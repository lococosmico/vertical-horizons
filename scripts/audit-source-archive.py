#!/usr/bin/env python3
"""Check the optional My Progress source archive for common credential leaks.

This is a high-confidence pattern scan, not a proof that an archive is secret-free.
Matched values are never printed.
"""
from pathlib import Path
import re
import sys
from zipfile import BadZipFile, ZipFile

ARCHIVE = Path("my-progress-source.zip")

PATTERNS = {
    "private-key PEM": re.compile(
        rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"
    ),
    "Supabase secret key": re.compile(rb"sb_secret_[A-Za-z0-9_-]{20,}"),
    "PostgreSQL URL with embedded password": re.compile(
        rb"postgres(?:ql)?://[^/\s:@]+:[^@\s]+@",
        re.IGNORECASE,
    ),
    "GitHub access token": re.compile(rb"gh[pousr]_[A-Za-z0-9_]{30,}"),
    "AWS access key ID": re.compile(rb"AKIA[0-9A-Z]{16}"),
    "Resend API key": re.compile(rb"re_[A-Za-z0-9_-]{20,}"),
    "service-role key assignment": re.compile(
        rb"SUPABASE_SERVICE_ROLE_KEY\s*[:=]\s*['\"]?[^\s'\";]{24,}",
        re.IGNORECASE,
    ),
}

SENSITIVE_PATH_PARTS = {
    ".env",
    ".env.local",
    ".env.production",
    ".env.production.local",
    "id_rsa",
    "id_ed25519",
    "service_role.key",
}

def main() -> int:
    if not ARCHIVE.exists():
        print("Source archive not present; archive scan skipped.")
        return 0

    try:
        with ZipFile(ARCHIVE) as archive:
            names = archive.namelist()
            runtime_metadata = [
                name for name in names
                if ".temp" in Path(name.replace("\\", "/")).parts
            ]
            path_findings = [
                name for name in names
                if any(part.lower() in SENSITIVE_PATH_PARTS
                       for part in Path(name.replace("\\", "/")).parts)
            ]

            findings: list[tuple[str, str]] = []
            for name in names:
                if name.endswith("/"):
                    continue
                try:
                    content = archive.read(name)
                except (KeyError, RuntimeError, BadZipFile):
                    findings.append((name, "unreadable archive entry"))
                    continue
                for label, pattern in PATTERNS.items():
                    if pattern.search(content):
                        findings.append((name, label))

    except (BadZipFile, OSError) as error:
        print(f"Source archive could not be read: {type(error).__name__}")
        return 2

    if runtime_metadata:
        print("WARNING: local Supabase CLI metadata is present:")
        for name in runtime_metadata:
            print(f"  - {name}")
    if path_findings:
        print("WARNING: credential-related file paths are present:")
        for name in path_findings:
            print(f"  - {name}")
    if findings:
        print("POTENTIAL CREDENTIAL LEAKS DETECTED (values suppressed):")
        for name, label in findings:
            print(f"  - {name}: {label}")
        return 1

    print("No configured high-confidence credential patterns found.")
    print("This scan is not a guarantee that the archive contains no secrets.")
    return 0

if __name__ == "__main__":
    sys.exit(main())

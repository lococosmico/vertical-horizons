#!/usr/bin/env python3
"""Prepare a TEST-only build from the already public Supabase client config.

The existing browser bundle contains a public anon/publishable key by design.
This script extracts it only after checking the TEST project reference and key
role. It never prints or commits the key; GitHub Actions receives it through
its ephemeral GITHUB_ENV file.
"""
from __future__ import annotations

import base64
import json
import os
import re
import sys
from urllib.parse import urlparse

EXPECTED_REF = "rstclmqbwvyezlmyhqxb"
BUNDLE_PATH = "my-progress/assets/app.js"
CLIENT_PATTERN = re.compile(
    r'Fn\("(https://[a-z0-9-]+\.supabase\.co)","([^"]+)",\{auth:',
    re.IGNORECASE,
)


def key_role(key: str) -> str | None:
    if key.startswith("sb_publishable_"):
        return "publishable"
    if key.startswith("sb_secret_"):
        return "secret"
    parts = key.split(".")
    if len(parts) != 3:
        return None
    try:
        payload = parts[1] + "=" * (-len(parts[1]) % 4)
        decoded = base64.urlsafe_b64decode(payload.encode("ascii"))
        value = json.loads(decoded.decode("utf-8"))
        return value.get("role")
    except (ValueError, UnicodeError, json.JSONDecodeError):
        return None


def main() -> int:
    # TEST's publishable key is deliberately public and kept as an explicit
    # build input; production builds never consume this file or variable.
    url = os.environ.get("SUPABASE_TEST_URL", "").strip()
    project_ref = os.environ.get("SUPABASE_TEST_PROJECT_REF", "").strip()
    key = os.environ.get("SUPABASE_TEST_PUBLISHABLE_KEY", "").strip()

    if not all((url, project_ref, key)):
        print("Missing explicit TEST URL, project reference or publishable key.", file=sys.stderr)
        return 2

    role = key_role(key)
    if (
        url != f"https://{EXPECTED_REF}.supabase.co"
        or project_ref != EXPECTED_REF
        or role not in {"publishable", "anon"}
        or key_role(key) == "secret"
        or key.startswith("sb_secret_")
    ):
        print("The supplied client configuration is not an approved key for the pinned TEST project.", file=sys.stderr)
        return 2

    github_env = os.environ.get("GITHUB_ENV")
    if not github_env:
        print("GITHUB_ENV is required; this script will not write build credentials to the repository.", file=sys.stderr)
        return 2

    values = {
        "VH_ENV": "test",
        "SUPABASE_TEST_URL": url,
        "SUPABASE_TEST_PROJECT_REF": project_ref,
        "SUPABASE_TEST_PUBLISHABLE_KEY": key,
    }
    with open(github_env, "a", encoding="utf-8") as output:
        for name, value in values.items():
            if "\\n" in value or "\\r" in value:
                raise ValueError(f"Invalid newline in {name}")
            output.write(f"{name}={value}\\n")

    print("Prepared isolated TEST build configuration from the explicit public TEST client key; key value suppressed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

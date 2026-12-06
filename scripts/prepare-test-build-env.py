#!/usr/bin/env python3
"""Prepare and validate an isolated TEST-only browser build configuration.

The TEST publishable key is public by design. It is passed explicitly by the
quality workflow and is validated against the pinned TEST project reference.
The key value is never printed and is written only to the ephemeral GITHUB_ENV
file used by the remainder of the current workflow job.
"""
from __future__ import annotations

import base64
import json
import os
import sys

EXPECTED_REF = "rstclmqbwvyezlmyhqxb"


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
        or key.startswith("sb_secret_")
        or role == "service_role"
    ):
        print("The supplied client configuration is not an approved key for the pinned TEST project.", file=sys.stderr)
        return 2

    github_env = os.environ.get("GITHUB_ENV")
    if not github_env:
        print("GITHUB_ENV is required; no build configuration was written.", file=sys.stderr)
        return 2

    values = {
        "VH_ENV": "test",
        "SUPABASE_TEST_URL": url,
        "SUPABASE_TEST_PROJECT_REF": project_ref,
        "SUPABASE_TEST_PUBLISHABLE_KEY": key,
    }
    with open(github_env, "a", encoding="utf-8") as output:
        for name, value in values.items():
            if "\n" in value or "\r" in value:
                raise ValueError(f"Invalid newline in {name}")
            output.write(f"{name}={value}\n")

    print("Validated dedicated TEST project configuration; public key value suppressed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

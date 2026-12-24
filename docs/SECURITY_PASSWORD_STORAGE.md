# Password storage contract

AegisED's backend password service uses Node.js `scrypt` with a fresh 16-byte
random salt for every hash. The current derivation parameters are
`N=32768`, `r=8`, `p=1`, a 64-byte derived key, and a 64 MiB maximum
memory allowance.

## Stored representation

The service serializes each record as:

```text
<32 lowercase hexadecimal salt characters>:<128 lowercase hexadecimal key characters>
```

The salt is not secret and must be stored beside the derived key. Never store
or log the plaintext password. Existing records should be migrated only through
an explicit, reviewed password-reset or rehash flow.

## Input and verification guarantees

- Hashing accepts only non-empty strings and rejects other input types with a `TypeError`.
- Passwords are treated as exact strings: Unicode code points and leading/trailing whitespace are not trimmed or normalized.
- Verification rejects empty and non-string candidates before running the expensive derivation step.
- Reject non-string password candidates.
- Validate the stored representation before using its components.
- Derive a candidate key using the stored salt.
- Compare equal-length derived keys with `timingSafeEqual`.
- Treat malformed records as authentication failures.

## Verification

Run the backend regression suite from `backend/`:

```bash
npm test
```

The password-specific tests cover serialization, per-hash salt independence,
malformed records, and candidate input types. This document describes the
current implementation; it is not a substitute for deployment-level secret
management, rate limiting, or credential-rotation procedures.

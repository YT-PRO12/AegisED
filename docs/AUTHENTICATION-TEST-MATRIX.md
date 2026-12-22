# Authentication and Session Test Matrix

This document maps the API's authentication contracts to the regression tests that guard them. These are local contract checks; they do not replace a hosted penetration test or a production configuration review.

## Session lifecycle

| Contract | Implementation | Regression coverage |
|---|---|---|
| Session cookie is HTTP-only, strict same-site, root-scoped, and expires after eight hours | `backend/src/controllers/authController.js` | `backend/tests/session-cookie.test.js`, `backend/tests/logout-cookie-contract.test.js` |
| Production cookie uses the `__Host-` prefix and the Secure attribute | `backend/src/config/env.js`, `authController.js` | `backend/tests/logout-cookie-contract.test.js` |
| Session lookup uses a SHA-256 digest, not the raw cookie value | `backend/src/middleware/auth.js` | `backend/tests/token-hash-contract.test.js`, `backend/tests/session-query-contract.test.js` |
| Expired sessions and inactive users are not authenticated | `backend/src/middleware/auth.js` | `backend/tests/session-cookie.test.js`, `backend/tests/session-query-contract.test.js` |

## Request integrity and authorization

- `GET`, `HEAD`, and `OPTIONS` are treated as safe methods and do not require a CSRF header.
- State-changing methods require an exact lower-case 64-character hexadecimal CSRF token match.
- Role middleware authorizes only explicitly listed roles.
- A doctor may access a case only when both identity and assignment IDs are valid and equal.

Relevant tests: `csrf-method-matrix.test.js`, `csrf-constant-time-contract-nov25.test.js`, `auth-role-allowlist-contract.test.js`, `auth-identity-guards-nov21.test.js`, and `case-ownership-missing-identity-nov24.test.js`.

## Password storage

Password records use a fresh 16-byte random salt and a 64-byte scrypt-derived key, encoded as lower-case hexadecimal components separated by a colon. Verification performs a derivation for malformed stored records using a fixed dummy salt/key before returning false.

Relevant tests: `password-hash-format-contract.test.js` and `password-hash.test.js`.

## Transactional cleanup

Session creation and audit writes use the shared transaction helper. The helper must attempt rollback after a transaction error, release the client, and preserve the original operation error if rollback or release also fails.

Relevant tests: `transaction.test.js` and `transaction-cleanup-edgecases.test.js`.

## Verification

Run the backend tests from the backend directory:

```sh
npm test
```

A passing test suite demonstrates the listed local contracts only. It does not establish availability, production deployment health, clinical suitability, or protection against every attack.

# API validation contract

The backend validates path, query, and body values before controllers operate on them. Keep these server-side rules aligned with clients and integration tests.

## Identifiers

Path identifiers are positive decimal strings in the range 1 through 2,147,483,647. Zero, negative values, decimals, exponent/hex notation, leading-zero forms, repeated query values, and out-of-range integers are rejected.

## List queries

| Field | Default | Contract |
|---|---:|---|
| page | 1 | Positive decimal integer |
| limit | 20 | Positive decimal integer, maximum 100 |
| search | Empty string | String, maximum 120 characters |
| status | Unset | Optional string, maximum 24 characters |
| priority | Unset | Critical, Urgent, or Stable |
| sort | id | id, name, created_at, priority, or arrival_time |
| order | desc | asc or desc |

The server derives offset from page and limit and rejects offsets above the signed PostgreSQL integer boundary. Avoid accepting a client-provided SQL expression as a sort key; keep sort fields allowlisted.

## Request body schemas

Patient, doctor, bed, emergency case, login, user, and vital-sign schemas are strict objects. Unknown properties are rejected. Vital-sign values are bounded individually, and user roles and status/priority values are enumerated.

## Review expectations

Use parameterized SQL for values, keep database identifiers out of user-controlled query fragments, and add tests for both accepted boundaries and rejected alternate encodings. Frontend validation improves usability but never replaces API validation.

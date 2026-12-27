# AegisED Operations Runbook

This runbook covers first-line checks for the deployed React/Express application and its separate FastAPI decision-support service. It is intended for the project operator; it does not replace the provider's incident, database recovery, or backup procedures.

## 1. Confirm the release before changing production

1. Identify the intended `main` commit and inspect its diff.
2. Confirm the GitHub Actions run for that exact commit has completed successfully.
3. Review the release-readiness record and outstanding evidence boundaries.
4. Confirm the configured Render service, Neon database, and ML service settings in their owner-controlled dashboards. Do not infer active deployment settings from Dockerfiles or repository examples.
5. Back up the database before any schema migration. Verify the migration against a disposable restored copy first.

Do not deploy a commit merely because it exists on `main`; verify the commit-specific CI result.

## 2. Distinguish liveness from readiness

| Check | Meaning | Expected behavior |
| --- | --- | --- |
| `GET /api/health` | Express process liveness | Returns a small service/status response |
| `GET /api/ready` | Database readiness | Executes `SELECT 1`; returns 503 when PostgreSQL is unavailable |
| Authorized `GET /api/services` | API and ML-service status | Calls the ML service health endpoint and reports availability |

A successful `/api/health` response does not prove that PostgreSQL or the ML service is reachable. `/api/ready` does not check model inference, knowledge retrieval, queue behavior, or browser workflows. Use the authorized service-status route and the release smoke checks for those separate dependencies.\n\nWhen PostgreSQL is unavailable, `/api/ready` returns HTTP 503 with the fixed message `Database unavailable`; it does not return connection strings, driver messages, or database internals. The response still carries `X-Request-ID` for correlation. Readiness responses are covered by `backend/tests/ready-route-contract.test.js`, including the distinction between process liveness and database readiness.

## 3. Diagnose an AI-service incident

The Express application calls FastAPI server-to-server using the configured `ML_SERVICE_URL` and shared `ML_SERVICE_TOKEN`. The browser must never receive the service token.

When model or retrieval requests fail:

1. Check the main service's health and database readiness first.
2. Check the ML service's health in its deployment dashboard and confirm the configured internal URL is still valid.
3. Confirm both services have the same private token configured, without printing either token to logs or chat.
4. Inspect timestamp, request ID, route and status from the structured application log. The API logs request metadata and error codes, not request bodies.
5. Retry only after confirming whether the original operation persisted. Do not blindly replay a state-changing workflow action.

Upstream model validation errors are mapped to a bounded client error. Timeouts, network failures, invalid JSON and non-success upstream responses fail closed as service-unavailable errors. Workflow operations that do not depend on the model remain available where their own dependencies are healthy. Do not replace an unavailable model response with a fabricated score or clinical recommendation.

## 4. Review configuration safely

- `PORT` must be an integer from 1 through 65535.
- `APP_ORIGIN` must be one absolute HTTP(S) origin without credentials, path, query or fragment. Production requires HTTPS and an explicit value.
- `TRUST_PROXY_HOPS` must be an integer from 0 through 32. Set it to the actual trusted proxy chain length; do not guess or widen it to work around client-IP behavior.
- Production requires `DATABASE_URL` and `ML_SERVICE_TOKEN`.
- When database TLS is enabled, certificate verification remains enabled. Do not work around certificate errors by disabling verification.
- Keep environment values and generated credentials out of commits, screenshots, tickets and shared terminal output.

Invalid port, origin or proxy configuration stops the process during startup. See [production deployment](DEPLOYMENT.md) for the setting responsibilities and [configuration audit](CONFIGURATION_AUDIT.md) for additional context.

## 5. Use the right verification boundary

From the repository root:

```bash
python scripts/check_repository.py
python scripts/verify_package.py --source-only
npm run lint
npm run build
```

Backend unit tests from `backend/`:

```bash
npm test
```

Python ML-service tests from `ml-service/`:

```bash
python -m pytest -q
```

Native PostgreSQL integration tests and browser checks require the documented disposable test database, matching private service token and a running ML service. They create synthetic records. Never point them at the live database. PGlite is useful for isolated application tests but does not prove native PostgreSQL multi-connection locking behavior.

## 6. Data and clinical-safety boundaries

Use synthetic patient and operational data in demos, fixtures and screenshots. Do not copy real patient records into issues or logs. AI predictions are decision-support outputs; trained metrics on synthetic scenarios do not establish clinical validity, diagnostic performance, regulatory compliance or fitness for autonomous triage. Human review remains part of the workflow.

## 7. Escalation and recovery notes

For suspected database failure, preserve logs and request IDs, check the provider status, and use the provider-approved backup/restore process. Do not delete volumes or reset branches as an incident workaround.

For deployment or migration failure, retain the last known-good application commit and the migration output. A code rollback does not reverse a database schema migration. Follow the migration-specific recovery procedure and verify against a restored copy before attempting another production migration.

Record the incident timeline, affected service, exact commit, request IDs, observed status codes, recovery action, and verification result. Never include tokens, passwords, raw patient payloads or private upstream response bodies in the incident record.

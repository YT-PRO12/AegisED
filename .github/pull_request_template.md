## Change summary
<!-- Describe the emergency-operations behavior changed and why. -->

## Affected workflow
- [ ] Registration / intake
- [ ] Recommendation review / override
- [ ] Doctor or bed allocation
- [ ] Treatment / discharge
- [ ] Analytics / audit
- [ ] Deployment / documentation

## Safety and integrity
- [ ] Only synthetic/demo patient data is used; no real patient information is added.
- [ ] Backend authorization remains authoritative; the UI is not a security boundary.
- [ ] Allocation changes preserve transaction and concurrency guarantees.
- [ ] Sensitive workflow actions remain auditable.
- [ ] ML is described as non-clinically-validated decision support, never autonomous care.

## Verification
Commands and evidence actually produced:
```text
<!-- Record exact commands, pass/fail results, and any unavailable services. -->
```
- [ ] Relevant API, frontend, and ML checks were run.
- [ ] PostgreSQL/Neon integration and browser checks are labeled pending if not executed.
- [ ] Migration and rollback impact is documented.

## Reviewer notes
<!-- Include risks, operational impact, and any intentionally deferred checks. -->
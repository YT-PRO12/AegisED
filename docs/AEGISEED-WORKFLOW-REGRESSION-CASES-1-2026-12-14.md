# AegisED workflow regression cases

- Verify role checks on every protected workflow transition.
- Ensure allocation operations are transactional under concurrent requests.
- Preserve an audit event for privileged state changes.
- Reject malformed identifiers before database access.
- Return request correlation IDs for operational troubleshooting.

Review note: these are regression expectations. They are not a claim that the checks have been executed.

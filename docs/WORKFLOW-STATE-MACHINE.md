# Emergency workflow state machine

This document describes the transitions implemented by the emergency workflow controller. It is an engineering reference, not a clinical protocol.

## Legal case progression

| Current state | Operation | Next state | Required condition |
|---|---|---|---|
| Waiting | Assign doctor | Assigned | No doctor is assigned; selected doctor exists and is Available |
| Assigned | Start treatment | In Treatment | A doctor and a bed are assigned |
| In Treatment | Complete treatment | Completed | A doctor and a bed are assigned |
| Completed | Discharge patient | Discharged | A doctor and a bed are assigned |

Bed assignment is a separate operation available only after a doctor is assigned. It does not advance the case state. The selected bed must exist, be Available, and have no patient attached.

## Role boundaries

- ADMIN and NURSE may assign doctors and beds.
- ADMIN and DOCTOR may start, complete, and discharge treatment.
- A doctor making a case request must also match the case's assigned doctor identity.
- The API checks the role and ownership on the server; a hidden or disabled UI control is not an authorization boundary.

## Resource lifecycle

Doctor assignment changes the doctor's status to Busy. Bed assignment changes the bed to Occupied and associates the patient. Discharge changes the doctor back to Available and the bed back to Available, clearing its patient association.

## Consistency and audit requirements

Each transition uses the transaction service, locks the emergency-case row, validates the current state, updates the associated patient/resource records, and writes an audit event before commit. A failure must not leave only part of the transition persisted.

When changing this workflow, extend integration coverage for concurrent assignment, unavailable resources, invalid transition order, discharge cleanup, and audit persistence. A passing mocked transaction test alone does not prove PostgreSQL locking or concurrency behavior.

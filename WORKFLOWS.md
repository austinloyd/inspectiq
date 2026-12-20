# Workflows and roles

## Inspection workflow

1. Sign in. Public registration creates an inspector account.
2. A supervisor or administrator adds PCB records in the PCB registry. Inspectors can view the registry.
3. An authenticated user selects a board from Inspections and starts a check. The PCB status changes to `in_inspection`.
4. Record each finding with a category, description, severity, and optional board location. Findings can be marked resolved while the inspection is still open.
5. Add notes and complete the inspection as `OK` or `NG`. An `NG` result needs at least one defect. An `OK` result is allowed only when no defects were recorded.
6. Completing an inspection changes the PCB status to `passed` for `OK` and `failed` for `NG`. Completed inspection records are read-only.
7. Use the inspection queue to review history or download a CSV report. Optional report dates use `YYYY-MM-DD` and include the whole selected end date.

## Roles

| Role | Access |
| --- | --- |
| Inspector | View PCB records; start inspections; view and edit their own open inspections and defects; view personal inspection metrics; export their inspection records. |
| Supervisor | View all PCB and inspection records; add and update PCB records; manage any open inspection; view aggregate metrics; export all inspection records. |
| Admin | Supervisor access plus PCB deletion. |

The API enforces these permissions even when a request bypasses the client. The client also hides PCB creation from inspectors and requires a signed-in session for workspace routes.

## Account provisioning

Public registration never accepts a role from the request and creates an inspector account. The application does not yet provide a supervisor or administrator user-management screen. Promote the first privileged account only through a trusted, audited MongoDB administration process; never add a role picker to public registration.

## Status definitions

- PCB: `pending`, `in_inspection`, `passed`, or `failed`.
- Inspection: `pending`, `OK`, or `NG`.
- Defect severity: `low`, `medium`, `high`, or `critical`.
- Defect status: `open`, `resolved`, or `waived`.

# API reference

Base URL: `http://localhost:5000/api`. JSON requests use `Content-Type: application/json`. Authenticated endpoints require `Authorization: Bearer <token>` from `/auth/login`.

## Health and authentication

| Method and path | Access | Description |
| --- | --- | --- |
| `GET /health` | Public | Returns API service status. |
| `POST /auth/register` | Public | Body: `name`, `email`, `password`. Password must have at least 8 characters. Creates an inspector account and returns the same generic `202` response for new and already-used email addresses. |
| `POST /auth/login` | Public | Body: `email`, `password`. Returns an 8-hour bearer token and public user fields on success. Invalid or inactive credentials return `401`. |
| `GET /auth/me` | Signed in | Returns the current active user. |

Public user fields are `id`, `name`, `email`, and `role`. Password hashes are never returned.

## PCB registry

| Method and path | Access | Description |
| --- | --- | --- |
| `GET /pcbs?page=1&limit=20&q=term` | Signed in | Paginated PCB list. `limit` is capped at 100 and search at 80 characters. Search covers serial, part, and batch numbers. |
| `GET /pcbs/:id` | Signed in | Returns one PCB record. |
| `POST /pcbs` | Supervisor or admin | Creates a PCB. Required: `serialNumber`, `partNumber`. Optional: `revision`, `batchNumber`, `manufacturer`, `notes`. Status and creator are set by the server. |
| `PATCH /pcbs/:id` | Supervisor or admin | Updates allowed PCB fields: serial, part, revision, batch, manufacturer, status, notes. |
| `DELETE /pcbs/:id` | Admin | Deletes a PCB record. |

## Inspections and defects

| Method and path | Access | Description |
| --- | --- | --- |
| `GET /inspections?page=1&limit=20&result=pending` | Signed in | Lists inspections. Inspectors see only their own records; supervisors and admins see all. `result` may be `pending`, `OK`, or `NG`. |
| `POST /inspections` | Signed in | Starts an inspection. Body: `pcbId`, optional `notes`. |
| `GET /inspections/:id` | Owner inspector, supervisor, admin | Returns inspection, PCB summary, inspector summary, and defect list. |
| `POST /inspections/:id/defects` | Owner inspector, supervisor, admin | Adds a defect with required `category` and `description`, and optional `severity` and `location`. Only open inspections can change. |
| `PATCH /inspections/:id/defects/:defectId` | Owner inspector, supervisor, admin | Sets defect `status` to `open`, `resolved`, or `waived` while the inspection is open. |
| `PATCH /inspections/:id` | Owner inspector, supervisor, admin | Saves `notes` and optionally completes with `result: "OK"` or `result: "NG"`. NG requires one or more defects; OK requires none. Completion updates the PCB status. |

## Analytics and reports

| Method and path | Access | Description |
| --- | --- | --- |
| `GET /analytics/summary` | Signed in | Returns board count, inspection count, pending inspections, OK and NG totals, open defects, and completed-inspection OK rate. Inspector metrics are scoped to that inspector. |
| `GET /reports/inspections.csv?from=YYYY-MM-DD&to=YYYY-MM-DD` | Signed in | Downloads inspection records and defect counts as CSV. Date filters are optional; the end date is inclusive. Inspector exports are scoped to that inspector. Spreadsheet formula-like values are neutralized. |

Errors use a JSON body with a `message`. Common status codes are `400` invalid input, `401` missing or invalid authentication, `403` insufficient role or ownership, `404` missing record, and `409` duplicate serial or invalid workflow state.

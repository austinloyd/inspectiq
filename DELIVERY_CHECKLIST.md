# InspectIQ delivery checklist

## Implementation

- [x] Root project scripts and environment templates
- [x] React + Vite client with sign-in, registration, workspace navigation, dashboard, PCB registry, and inspection screens
- [x] Express API with MongoDB connection, authentication, role checks, PCB and inspection workflows
- [x] OK/NG classification, aggregate dashboard metrics, and CSV export
- [x] Setup, workflow, API, and CodeZero AI usage documentation
- [x] Backend and frontend test files

## Verification status

- [ ] Install server and client dependencies
- [ ] Run backend tests with `npm --prefix server test`
- [ ] Run frontend tests with `npm --prefix client test`
- [ ] Build the client with `npm --prefix client run build`
- [ ] Start the API with a configured MongoDB Atlas URI and confirm `/api/health`
- [ ] Exercise registration/login, role restrictions, PCB creation, inspection completion, analytics, and CSV download against a development database
- [ ] Re-review the security fixes and confirm the exported CSV opens as text for formula-like input

The approved CodeZero plan did not declare verification commands, so none of the runtime checks above were run during implementation.

## Before deployment

- [ ] Provision the first supervisor/admin account through a trusted, audited database process
- [ ] Configure production `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and client `VITE_API_URL`
- [ ] Confirm MongoDB network access, database user permissions, HTTPS, and allowed client origin
- [ ] Review deployment, monitoring, backup, and recovery procedures

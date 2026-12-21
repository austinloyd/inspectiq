# InspectIQ

InspectIQ is a PCB quality inspection workspace for managing board records, inspection results, defects, and quality reporting. It combines a React web client, an Express REST API, and MongoDB persistence.

**Repository:** [github.com/austinloyd/inspectiq](https://github.com/austinloyd/inspectiq)

## Features and functionality

- User registration and sign-in with bearer-token authentication.
- Role-based access for inspectors, supervisors, and administrators.
- PCB registry for authorized users to add and update board records.
- Inspection workflow with findings, severity, board locations, notes, and resolution status.
- OK/NG inspection completion with PCB status updates and validation.
- Dashboard metrics and inspection history.
- CSV export for inspection records.

Public registration creates inspector accounts. The first supervisor or administrator must be provisioned through a trusted MongoDB administration process; there is no public role selector.

## Technologies

- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication and security:** JSON Web Tokens, bcryptjs, Helmet, CORS
- **Checks:** Node.js test runner, Vitest, Testing Library

## Application architecture

The React single-page client presents the workspace and sends JSON requests to the Express API. The API validates authentication and role permissions, applies inspection and PCB workflow rules, and reads or writes records through Mongoose models in MongoDB.

```text
Browser (React + Vite)
        │ REST API requests with bearer token
        ▼
Express API ── authentication, permissions, workflow rules
        │
        ▼
MongoDB (Mongoose models)
```

## Setup and installation

### Prerequisites

- Node.js and npm
- A MongoDB Atlas cluster, database user, and network access for your development machine

### Configure environment

1. Copy the root `.env.example` to `server/.env`.
2. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long, unique random value.
3. Keep `CLIENT_URL=http://localhost:5173` for the default local client URL.
4. Copy `client/.env.example` to `client/.env` and set `VITE_API_URL=http://localhost:5000/api` if it is not already set.
5. Keep both environment files private. Never commit real credentials.

The API connects to MongoDB before listening and exits with an error if the connection settings are missing or invalid.

### Install dependencies

Run these commands from the repository root:

```sh
npm install --prefix server
npm install --prefix client
```

See [SETUP.md](SETUP.md) for the full environment and account provisioning notes.

## Run the application

Start the API and client in separate terminals from the repository root:

```sh
npm --prefix server run dev
```

```sh
npm --prefix client run dev
```

Open the client URL printed by Vite, normally [http://localhost:5173](http://localhost:5173). The API health endpoint is [http://localhost:5000/api/health](http://localhost:5000/api/health).

## Short demonstration

1. Register an inspector account and sign in.
2. A supervisor or administrator adds a PCB to the registry.
3. Select the board in Inspections, record findings and notes, and resolve findings where appropriate.
4. Complete the inspection as OK or NG, then review the updated status and dashboard metrics.
5. Download a CSV report from the inspection history.

No hosted live demo or screenshot is published yet. The walkthrough above describes the local application flow; role restrictions and account provisioning are documented in [WORKFLOWS.md](WORKFLOWS.md).

## AI development experience: CodeZero

CodeZero was used to break the work into reviewable phases and tasks, implement the application, and track review and documentation work. Specific tasks included:

- Organizing the work into setup, backend, frontend, analytics and reports, testing, and documentation phases.
- Building the React/Vite client scaffold, Express API, and MongoDB connection flow.
- Implementing authentication, role checks, PCB and inspection workflows, dashboard metrics, and CSV export.
- Applying security review findings: generic registration responses, input bounds, explicit PCB create fields, and CSV formula-injection guards with regression cases.
- Adding frontend and backend test files plus setup, workflow, API, and delivery documentation.

See [CODE0_AI_USAGE.md](CODE0_AI_USAGE.md) for the detailed AI development record. Runtime tests, the client production build, and end-to-end MongoDB checks still need to be run; see [DELIVERY_CHECKLIST.md](DELIVERY_CHECKLIST.md) for the verification status.

## More documentation

- [Setup guide](SETUP.md)
- [Workflows and roles](WORKFLOWS.md)
- [API reference](API.md)
- [CodeZero AI usage record](CODE0_AI_USAGE.md)
- [Delivery checklist](DELIVERY_CHECKLIST.md)


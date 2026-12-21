# InspectIQ

InspectIQ is a PCB quality inspection and defect management application. It provides a React client, an Express API, MongoDB persistence, role-based access, inspection workflows, analytics, and CSV reporting.

## Project layout

- `client/` - React + Vite web application
- `server/` - Express API and MongoDB models
- `SETUP.md` - setup and environment configuration

## Getting started

Follow [SETUP.md](SETUP.md) to configure MongoDB, install dependencies, and start the API and client.

## Configuration

The server uses `PORT`, `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`. The client uses `VITE_API_URL` from `client/.env`. Never commit real credentials.


runs on http://localhost:5173/

See [WORKFLOWS.md](WORKFLOWS.md) for inspection procedures and role permissions, [API.md](API.md) for endpoints, [CODE0_AI_USAGE.md](CODE0_AI_USAGE.md) for the AI-assisted development record, and [DELIVERY_CHECKLIST.md](DELIVERY_CHECKLIST.md) for validation status.

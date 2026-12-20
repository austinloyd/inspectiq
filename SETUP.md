# InspectIQ setup

## Prerequisites

- Node.js and npm
- A MongoDB Atlas cluster, database user, and network access for the development machine

## Configure the environment

1. Copy the root `.env.example` to `server/.env`.
2. Set `MONGODB_URI` to the Atlas connection string and replace `JWT_SECRET` with a long, unique random value.
3. Keep `CLIENT_URL` set to the client origin, normally `http://localhost:5173`.
4. Copy `client/.env.example` to `client/.env`. Change `VITE_API_URL` only if the API uses a different origin or path.
5. Keep both `.env` files out of Git. The repository ignore rules already exclude them.

The API waits for MongoDB before listening. It exits with an error if `MONGODB_URI` is missing or the connection fails.

## Install dependencies

From the repository root:

```powershell
npm install --prefix server
npm install --prefix client
```

## Start the application

Open two terminals at the repository root:

```powershell
npm --prefix server run dev
```

```powershell
npm --prefix client run dev
```

Open the Vite address printed by the client, normally `http://localhost:5173`. The API health endpoint is `http://localhost:5000/api/health`.

## Checks

```powershell
npm --prefix server test
npm --prefix client test
npm --prefix client run build
```

These commands are documented for local use. The CodeZero plan did not declare verification commands, so they were not run during this work.

## First administrator

Public registration creates inspector accounts only. Promote an initial supervisor or administrator through a trusted MongoDB administration process before using restricted PCB write actions. Do not expose a role selector on public registration.

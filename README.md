# Healthcare Appointment Platform

Book, manage and track doctor appointments. Use synthetic data only.

![How a booking travels through CareBook](docs/project-flow.svg)

## Project guide

New here? Open **[docs/project-guide.html](docs/project-guide.html)** in your
browser (download or clone first). It is one file with animated diagrams of the
architecture, user flows, database, folders and API.

## How it works

```mermaid
sequenceDiagram
    actor P as Patient
    participant W as Next.js
    participant A as Fastify API
    participant D as PostgreSQL
    P->>W: Confirm appointment
    W->>A: Forward with token from cookie
    A->>A: Check role, time and free slot
    A->>D: Lock doctor, insert booking and notification
    D-->>A: Saved, or overlap rejected
    A-->>W: 201 booked, or 409 slot taken
    W-->>P: Show the result
```

```mermaid
stateDiagram-v2
    [*] --> PENDING: patient books
    PENDING --> CONFIRMED: doctor confirms
    PENDING --> REJECTED: doctor rejects
    PENDING --> CANCELLED: patient cancels
    CONFIRMED --> COMPLETED: doctor completes
    CONFIRMED --> CANCELLED: patient or doctor cancels
```

## Parts

- `apps/web`: Next.js. Its API routes keep the access token in an HttpOnly cookie.
- `apps/api`: Fastify, Prisma and PostgreSQL.

## Setup

Needs Node 22 or newer and Docker.

If Docker runs inside WSL (Ubuntu), run the `docker` commands in the Ubuntu
terminal and the `npm` commands in your normal terminal:

```sh
cd "/mnt/d/Web Development/healthcare-ai-platform"
docker compose up -d
```

1. `npm install`
2. Copy `.env.example` to `.env` and fill it in. `DATABASE_URL` looks like
   `postgresql://USER:PASSWORD@localhost:5432/DB`.
3. Create `apps/web/.env.local` containing
   `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`
4. `docker compose up -d`
5. `cd apps/api && npx prisma migrate deploy && npx prisma generate`

## Run

In two terminals:

```sh
npm run dev -w @healthcare/api
npm run dev -w web
```

Open http://localhost:3000, register, then make yourself the admin:

```sh
npm run make-admin -w @healthcare/api -- you@example.com
```

Sign in again, add a doctor under Manage doctors, then sign in as the doctor
and set working hours. Patients can now book.

## Demo data

With the database running:

```sh
npm run seed:demo -w @healthcare/api
```

The home and login pages then offer one-click sign in. Password for all:
`Demo@1234567`.

| Role    | Email             |
| ------- | ----------------- |
| Patient | patient@demo.test |
| Doctor  | doctor@demo.test  |
| Admin   | admin@demo.test   |

The seed also adds more doctors, patients and appointments. Running it again
resets the demo data (for example, re-activates a deactivated demo doctor) and
leaves other accounts alone.

**Before deploying anywhere public:** these credentials are public, and the demo
admin can see every account's appointments and email. Do not run the seed there,
and set `NEXT_PUBLIC_DEMO_MODE=false`.

## Checks

```sh
npm test -w @healthcare/api          # no database needed
npm run typecheck -w @healthcare/api
npm run lint -w web
npm run build
```

For the end-to-end test, migrate a throwaway database and set
`TEST_DATABASE_URL` to it, then run `npm run test:integration -w @healthcare/api`.

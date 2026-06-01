# Smart Transport Backend

This backend folder aligns the project more closely with the report architecture:

- `Node.js` runtime
- `Express` REST API
- `PostgreSQL` connection support through `pg`

## Run locally

1. Create a PostgreSQL database, for example `smart_transport`
2. Run `backend/db/schema.sql`
3. Run `backend/db/seed.sql`
4. Copy `.env.example` to `.env` and set `DATABASE_URL`
5. Install dependencies inside `backend`
6. Start the server with `npm run dev`

If `DATABASE_URL` is not configured, the server responds using mock in-memory data so the API layer can still be demonstrated during project review.

The backend runs on port `4010` by default:

```bash
npm run dev
```

Open the admin demo panel in a browser:

```text
http://127.0.0.1:4010/admin
```

From the admin panel, the evaluator can add routes, buses, schedules, notifications, and simulate driver GPS location updates.
Routes, buses, and schedules can also be edited or deleted from the same panel.

## Current endpoints

- `GET /health`
- `GET /admin`
- `GET /api/overview`
- `GET /api/routes`
- `POST /api/routes`
- `PUT /api/routes/:routeId`
- `DELETE /api/routes/:routeId`
- `GET /api/schedules`
- `POST /api/schedules`
- `PUT /api/schedules/:scheduleId`
- `DELETE /api/schedules/:scheduleId`
- `GET /api/stops`
- `GET /api/notifications`
- `POST /api/notifications`
- `GET /api/live-tracking`
- `GET /api/admin/state`
- `POST /api/buses`
- `PUT /api/buses/:busId`
- `DELETE /api/buses/:busId`
- `POST /api/driver/location`

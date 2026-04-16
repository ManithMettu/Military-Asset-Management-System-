# Military Asset Management System

Initial full-stack framework for a secure Military Asset Management System using React, Node.js, Express, and MongoDB.

## Why MongoDB

- Flexible document modeling for varied asset categories (vehicles, weapons, ammunition).
- Strong support for event-like transaction records (purchases, transfers, assignments, expenditures).
- Aggregation-friendly queries for dashboard metrics and movement drill-downs.
- Easy horizontal scaling for multi-base and high-write logistics operations.

## Tech Stack

- Frontend: React (`react-scripts`), Axios
- Backend: Node.js, Express, Mongoose, JWT auth, RBAC middleware
- Database: MongoDB
- Logging: API request logging (`morgan`) + transaction audit logs (`AuditLog` collection)

## Implemented Features

- Dashboard metrics
  - Opening Balance
  - Closing Balance
  - Net Movement (`Purchases + Transfer In - Transfer Out`)
  - Assigned
  - Expended
- Filters across dashboard and history pages
  - Date range
  - Base
  - Equipment type
- Net movement details popup (bonus)
  - Purchases list
  - Transfer In list
  - Transfer Out list
- Purchases management
  - Create purchase entries
  - View purchase history with filters
- Transfers management
  - Create transfers between bases
  - View transfer history with timestamps
- Assignments and expenditures
  - Assign to personnel
  - Record expended assets
  - View both histories
- RBAC
  - `ADMIN`: full access
  - `BASE_COMMANDER`: scoped to assigned base for sensitive operations
  - `LOGISTICS_OFFICER`: purchases, transfers, dashboard visibility
- Audit logging
  - Create/Upsert transactions logged with actor + metadata

## Backend API Endpoints

### Auth
- `POST /api/auth/login`
- `POST /api/auth/register` (admin only)

### Dashboard
- `GET /api/dashboard`
- `GET /api/dashboard/net-movement-details`

### Inventory
- `POST /api/inventory/opening-balance`
- `GET /api/inventory`

### Purchases
- `POST /api/purchases`
- `GET /api/purchases`

### Transfers
- `POST /api/transfers`
- `GET /api/transfers`

### Assignments and Expenditures
- `POST /api/assignments/assign`
- `POST /api/assignments/expend`
- `GET /api/assignments`

## Project Structure

```text
k/
├── backend/
│   ├── index.js
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── scripts/
└── military-asset-management/
    ├── public/
    └── src/
        ├── components/
        ├── App.js
        ├── api.js
        └── index.js
```

## Setup Instructions

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed-admin
npm run dev
```

Default seeded admin:
- Email: `admin@military.local`
- Password: `Admin@123`

### 2) Frontend

```bash
cd military-asset-management
cp .env.example .env
npm install
npm start
```

Frontend runs on `http://localhost:3000` and points to backend at `http://localhost:5000/api`.

## RBAC Notes

- Auth uses Bearer JWT.
- Role checks are enforced by middleware on each route.
- Base commander requests are restricted to their `assignedBase`.

## Deployment Notes

- Backend: Render or Railway
- Frontend: Netlify or Vercel
- Set production env vars:
  - Backend: `MONGODB_URI`, `JWT_SECRET`, `PORT`
  - Frontend: `REACT_APP_API_URL`

### Deploy Backend on Vercel

This backend is now Vercel-ready with:
- `backend/api/index.js` serverless entrypoint
- `backend/vercel.json` rewrite to route all requests to Express app

Deploy steps:

```bash
cd backend
vercel
```

Set environment variables in Vercel project settings:
- `MONGODB_URI`
- `JWT_SECRET`
- `CORS_ORIGIN` (comma-separated allowed frontend origins)
- `PORT` (optional, serverless ignores fixed ports but safe to keep)

Then deploy production:

```bash
vercel --prod
```

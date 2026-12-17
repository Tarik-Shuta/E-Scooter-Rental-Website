# E-Scooter Rental Website

React frontend and Express + PostgreSQL backend for renting e-scooters: sign up, start and end rides, see ride history, and manage users as an admin.

## Setup

Needs Node 20.19+ and PostgreSQL.

```sh
createdb escooter

cd backend
cp .env.example .env    # fill in the database login and JWT_SECRET
npm install
npm run dev             # http://localhost:3000

cd ../frontend          # in a second terminal
cp .env.example .env    # add a Mapbox public token for the map page
npm install
npm run dev             # http://localhost:5173
```

The backend creates its tables on first start. Add scooters and make yourself an admin in SQL:

```sql
INSERT INTO scooters (name, current_location) VALUES ('Alpha', 'Ilidza'), ('Beta', 'Otoka');
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

## Checks

```sh
createdb escooter_test          # once; the tests wipe this database
cd backend && npm test
cd frontend && npm run lint && npm run build
```

In production, serve `frontend/dist` and forward `/api` to the backend on the same domain.

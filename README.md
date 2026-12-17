# Urban Move

A full-stack e-scooter rental app for Sarajevo. Riders find a scooter on a live map, unlock it, and pay by the minute. Admins manage the fleet, the rides and the users.

![Home page](docs/home.webp)

| Riding | Fleet management |
| --- | --- |
| ![Active ride with timer, running cost and drop-off zone](docs/ride.webp) | ![Admin table of scooters](docs/fleet.webp) |

## Features

- **Live map:** nine parking zones with the number of scooters available in each
- **Rides:** a timer with the running cost, drop-off in any zone, a receipt and ride history
- **Admin:** revenue and usage figures, fleet management, all rides, user roles
- **Accounts:** sign-up and login with hashed passwords and JWT
- **Responsive and accessible:** works on phones, with the keyboard and with reduced motion

## Built with

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Mapbox GL
- **Backend:** Node.js, Express 5, TypeORM, PostgreSQL (local or Supabase)
- **Quality:** API tests on a real database, ESLint, GitHub Actions

## How it works

- **No double bookings.** Starting a ride locks the user and scooter rows in one transaction, so two people can't unlock the same scooter. A test sends simultaneous requests to check this.
- **The server sets the price.** It uses the scooter's own rate and counts every started minute. The browser only shows an estimate.
- **Low batteries leave the map.** A scooter that ends a ride below 15% goes to maintenance until an admin charges it.
- **Admin rights are read from the database** on every request, so removing them takes effect immediately.

## Run it locally

You need Node 20.19+ and a PostgreSQL database.

```sh
cd backend
cp .env.example .env    # fill in the database login and JWT_SECRET
npm install
npm run seed            # creates the tables and adds 18 scooters
npm run dev             # http://localhost:3000

cd ../frontend          # in a second terminal
cp .env.example .env    # add a Mapbox public token
npm install
npm run dev             # http://localhost:5173
```

To become an admin, sign up, run this in SQL, then log in again:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

## Checks

```sh
createdb escooter_test          # once; the tests wipe this database
cd backend && npm test
cd frontend && npm run lint && npm run build
```

In production, serve `frontend/dist` and forward `/api` to the backend on the same domain.

# Urban Move

A full-stack e-scooter rental app for Sarajevo. Riders find a scooter on a live map, unlock it, and pay by the minute. Admins manage the fleet, the rides and the users.

**Live demo: [urban-move.onrender.com](https://urban-move.onrender.com)**

No account needed: on the [login page](https://urban-move.onrender.com/login), click **Demo rider** or **Demo admin**. The first visit can take a minute while the free server wakes up.

![Home page](docs/home.webp)

| Riding | Fleet management |
| --- | --- |
| ![Active ride with timer, running cost and drop-off zone](docs/ride.webp) | ![Admin table of scooters](docs/fleet.webp) |

## Features

- **Live map:** nine parking zones with the number of scooters available in each
- **Rides:** a timer with the running cost, drop-off in any zone, a receipt and ride history
- **Admin:** revenue and usage figures, fleet management, all rides, user roles
- **Accounts:** sign-up and login with hashed passwords and JWT, plus one-click demo accounts
- **Responsive and accessible:** works on phones, with the keyboard and with reduced motion

## Built with

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Mapbox GL
- **Backend:** Node.js, Express 5, TypeORM, PostgreSQL (local or Supabase)
- **Quality:** API tests on a real database, ESLint, GitHub Actions
- **Hosting:** Render (static site and API), Supabase (PostgreSQL)

## How it works

- **No double bookings.** Starting a ride locks the user and scooter rows in one transaction, so two people can't unlock the same scooter. A test sends simultaneous requests to check this.
- **The server sets the price.** It uses the scooter's own rate and counts every started minute. The browser only shows an estimate.
- **Low batteries leave the map.** A scooter that ends a ride below 15% goes to maintenance until an admin charges it.
- **Admin rights are read from the database** on every request, so removing them takes effect immediately.
- **The demo resets itself.** The sample data is rebuilt around today's date when the server starts, after 20 idle minutes or after 3 hours. Registered visitors keep their rides, and the demo admin can't see who they are or change their accounts.
- **Sleeping servers are handled.** Free hosting stops when idle, so the site waits for the API to start and says why.
- **Login attempts are limited**, and the schema only changes through migrations.

## Run it locally

You need Node 20.19+ and a PostgreSQL database.

```sh
cd backend
cp .env.example .env    # fill in the database login and JWT_SECRET
npm install
npm run dev             # creates the tables and sample data, then runs on http://localhost:3000

cd ../frontend          # in a second terminal
cp .env.example .env    # add a Mapbox public token
npm install
npm run dev             # http://localhost:5173
```

With `DEMO_MODE=true`, the demo buttons on the login page work right away. **Demo mode replaces the fleet, so never turn it on for a real service.** Without it, run `npm run seed` to add 18 scooters.

To make your own account an admin, sign up, run this in SQL, then log in again:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

## Checks

```sh
createdb escooter_test          # once; the tests wipe this database
cd backend && npm test
cd frontend && npm run lint && npm run build
```

## Deploy

[`render.yaml`](render.yaml) describes both services. In Render, choose **New > Blueprint**, pick this repository, then enter the Supabase database login and a Mapbox public token. Migrations run when the API starts.

If Render changes either address because the name is taken, update it in `render.yaml` and `frontend/index.html`.

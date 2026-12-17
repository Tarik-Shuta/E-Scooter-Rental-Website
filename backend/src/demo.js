import { In, Not } from "typeorm";
import { AppDataSource } from "./config/data-source.js";
import { ZONES } from "./config/zones.js";
import { Ride } from "./entity/Ride.schema.js";
import { Scooter } from "./entity/Scooter.schema.js";
import { User } from "./entity/User.schema.js";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const IDLE_LIMIT = 20 * MINUTE;
const MAX_AGE = 180 * MINUTE;
const HISTORY_DAYS = 30;

export const DEMO_DOMAIN = "@demo.urbanmove.local";
export const DEMO_LOGINS = { rider: `rider${DEMO_DOMAIN}`, admin: `admin${DEMO_DOMAIN}` };

const PEOPLE = [
    { name: "Demo Rider", email: DEMO_LOGINS.rider, role: "user" },
    { name: "Demo Admin", email: DEMO_LOGINS.admin, role: "admin" },
    ...["Amina Hodžić", "Emir Begović", "Lejla Kovačević", "Dino Mehić", "Sara Delić", "Adnan Softić", "Ivana Marić", "Haris Alić"]
        .map((name, i) => ({ name, email: `guest${i + 1}${DEMO_DOMAIN}`, role: "user" })),
];

export const isDemoMode = () => process.env.DEMO_MODE === "true";
export const isDemoEmail = (email) => email.endsWith(DEMO_DOMAIN);
/** Sample people. Unlike the two shared logins, the demo admin may edit and delete them. */
export const isDemoGuest = (email) => isDemoEmail(email) && !Object.values(DEMO_LOGINS).includes(email);

// Scooters are named after rivers in Bosnia and Herzegovina.
const FLEET = {
    "Ilidža": ["Bosna", "Željeznica", "Neretva"],
    "Nedžarići": ["Una"],
    "Dobrinja": ["Drina", "Vrbas"],
    "Otoka": ["Sana", "Lašva"],
    "Grbavica": ["Spreča", "Tara"],
    "Vilsonovo": ["Miljacka"],
    "Marijin Dvor": ["Sutjeska", "Krivaja", "Rama"],
    "Skenderija": ["Pliva"],
    "Baščaršija": ["Ukrina", "Fojnica", "Trebišnjica"],
};
const NEEDS_CHARGING = { Neretva: 8, Rama: 12 };
const RIDING_NOW = { Vrbas: 6, Tara: 14, Fojnica: 23 }; // minutes since unlock

export const fleet = () =>
    Object.entries(FLEET)
        .flatMap(([current_location, names]) => names.map((name) => ({ name, current_location })))
        .map((scooter, i) => ({ ...scooter, price: [0.35, 0.4, 0.5][i % 3], battery_level: 100 - ((i * 17) % 60) }));

const pick = (items) => items[Math.floor(Math.random() * items.length)];
const kmBetween = (a, b) => Math.hypot((a.lng - b.lng) * 80, (a.lat - b.lat) * 111);

export const planDemo = (now, riderId, guestIds) => {
    const scooters = fleet().map((scooter, i) => ({
        ...scooter,
        id: i + 1,
        battery_level: NEEDS_CHARGING[scooter.name] ?? scooter.battery_level,
        status: scooter.name in NEEDS_CHARGING ? "maintenance" : scooter.name in RIDING_NOW ? "in_use" : "available",
    }));

    const finishedRide = (userId, daysAgo, hour) => {
        const scooter = pick(scooters);
        // Squaring favours the end of the list, which is the city centre.
        const from = ZONES[ZONES.length - 1 - Math.floor(Math.random() ** 2 * ZONES.length)];
        const to = pick(ZONES.filter((zone) => zone !== from));
        const duration = Math.round(3 + kmBetween(from, to) * 4 + Math.random() * 6);
        const startTime = new Date(Math.floor(now / DAY) * DAY - daysAgo * DAY + Math.floor(hour * 60) * MINUTE);
        return {
            userId,
            scooterId: scooter.id,
            startTime,
            endTime: new Date(startTime.getTime() + duration * MINUTE),
            startLocation: from.name,
            endLocation: to.name,
            duration,
            totalCost: Number((duration * scooter.price).toFixed(2)),
            status: "completed",
        };
    };

    const rides = [1, 3, 4, 8, 12, 17, 25].map((daysAgo) => finishedRide(riderId, daysAgo, 7 + Math.random() * 12));
    for (let daysAgo = HISTORY_DAYS; daysAgo > 0; daysAgo--) {
        const count = 4 + Math.floor(Math.random() * 5);
        for (let i = 0; i < count; i++) rides.push(finishedRide(pick(guestIds), daysAgo, 6 + Math.random() * 15));
    }
    scooters.filter(({ status }) => status === "in_use").forEach((scooter, i) => rides.push({
        userId: guestIds[i],
        scooterId: scooter.id,
        startTime: new Date(now - RIDING_NOW[scooter.name] * MINUTE),
        startLocation: scooter.current_location,
        status: "active",
    }));

    return { scooters, rides: rides.sort((a, b) => a.startTime - b.startTime) };
};

export const resetDemo = (now = Date.now()) =>
    AppDataSource.transaction(async (manager) => {
        // Same table order as the ride and admin transactions, so they queue instead of deadlocking.
        await manager.query("LOCK TABLE users, rides, scooters IN EXCLUSIVE MODE");

        // "!" is not a bcrypt hash, so no password can ever match it.
        await manager.upsert(User, PEOPLE.map((person) => ({ ...person, password: "!" })), ["email"]);
        const accounts = await manager.findBy(User, { email: In(PEOPLE.map(({ email }) => email)) });
        const riderId = accounts.find(({ email }) => email === DEMO_LOGINS.rider).id;
        const guestIds = accounts.filter(({ email }) => isDemoGuest(email)).map(({ id }) => id);

        // Rides a visitor never ended would block their scooter for good, so they go after a day.
        await manager.query(
            `DELETE FROM rides WHERE "userId" IS NULL OR "userId" = ANY($1) OR (status = 'active' AND "startTime" < $2)`,
            [accounts.map(({ id }) => id), new Date(now - DAY)]
        );

        // What is still active belongs to a registered visitor who is riding right now.
        const busy = (await manager.findBy(Ride, { status: "active" })).map(({ scooterId }) => scooterId);
        const { scooters, rides } = planDemo(now, riderId, guestIds);
        await manager.delete(Scooter, { id: Not(In(busy)) });
        // TypeORM drops a given id unless the columns are listed.
        await manager.createQueryBuilder().insert()
            .into(Scooter, Object.keys(scooters[0]))
            .values(scooters.filter(({ id }) => !busy.includes(id)))
            .execute();
        await manager.insert(Ride, rides.filter((ride) => ride.status !== "active" || !busy.includes(ride.scooterId)));
        // The ids were set by hand, so move the sequence past them.
        await manager.query("SELECT setval(pg_get_serial_sequence('scooters', 'id'), (SELECT max(id) FROM scooters))");
    });

/** Stale: never built, too old, or nobody has used a demo account for a while. */
export const isStale = (now, resetAt, activityAt) =>
    now - resetAt >= MAX_AGE || now - Math.max(resetAt, activityAt) >= IDLE_LIMIT;

// shortcut: kept in memory, move to the database if the API ever runs on more than one instance.
let lastReset = 0;
let lastActivity = 0;
let running = null;

export const noteDemoActivity = () => {
    lastActivity = Date.now();
};

/** Rebuilds stale demo data. Simultaneous callers share one reset. Stale data beats no demo, so it never throws. */
export const refreshDemo = () => {
    if (!running && isStale(Date.now(), lastReset, lastActivity)) {
        running = resetDemo()
            .then(() => { lastReset = Date.now(); })
            .catch((error) => console.error("Demo reset failed:", error))
            .finally(() => { running = null; });
    }
    return running;
};

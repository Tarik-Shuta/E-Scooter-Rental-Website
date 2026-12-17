// Runs against its own database, which it wipes: createdb escooter_test
process.env.DB_NAME = process.env.TEST_DB_NAME || "escooter_test";
process.env.JWT_SECRET ||= "test-secret";

import { after, before, test } from "node:test";
import assert from "node:assert/strict";

const { AppDataSource } = await import("../src/config/data-source.js");
const { default: app } = await import("../src/app.js");

let server, base;

const call = async (method, path, { token, body } = {}) => {
    const res = await fetch(base + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
};

const newUser = async (name) => {
    const credentials = { email: `${name}@example.com`, password: "secret1" };
    assert.equal((await call("POST", "/auth/signup", { body: { name, ...credentials } })).status, 201);
    const { body } = await call("POST", "/auth/login", { body: credentials });
    return { token: body.token, id: body.user.id };
};

const newScooter = () =>
    AppDataSource.getRepository("Scooter").save({ name: "S", current_location: "Otoka" });

before(async () => {
    await AppDataSource.initialize();
    await AppDataSource.synchronize(true);
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
    server?.close();
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

test("login and signup reject bad input", async () => {
    await newUser("first");
    const login = (body) => call("POST", "/auth/login", { body });
    const signup = (body) => call("POST", "/auth/signup", { body });

    assert.equal((await login({ password: "secret1" })).status, 400);
    assert.equal((await login({ email: "first@example.com" })).status, 400);
    assert.equal((await login({ email: "first@example.com", password: "nope" })).status, 401);
    assert.equal((await signup({ name: "x", password: "secret1" })).status, 400);
    assert.equal((await signup({ name: "x", email: "x@example.com", password: "123" })).status, 400);
    assert.equal((await login({ email: " First@Example.com", password: "secret1" })).status, 200);
    const duplicate = await signup({ name: "x", email: "FIRST@example.com", password: "secret1" });
    assert.deepEqual([duplicate.status, duplicate.body.message], [400, "An account with this email already exists"]);
});

test("a ride bills real minutes and updates the scooter", async () => {
    const { token } = await newUser("rider");
    const { id: scooterId } = await newScooter();

    const started = await call("POST", "/rides/start", { token, body: { scooterId } });
    assert.equal(started.status, 201);
    assert.equal(started.body.ride.startLocation, "Otoka");

    const ended = await call("POST", "/rides/end", { token, body: {} });
    assert.equal(ended.body.ride.duration, 1);
    assert.equal(ended.body.ride.totalCost, 0.5);

    const scooter = await AppDataSource.getRepository("Scooter").findOneBy({ id: scooterId });
    assert.equal(scooter.status, "available");
    assert.equal(scooter.battery_level, 99);
    assert.equal(scooter.current_location, "Otoka");
});

test("a ride uses the scooter's price, drop-off zone and battery", async () => {
    const { token } = await newUser("parker");
    const repo = AppDataSource.getRepository("Scooter");
    const { id } = await repo.save({ name: "P", current_location: "Otoka", price: 0.35, battery_level: 16 });
    await call("POST", "/rides/start", { token, body: { scooterId: id } });

    const active = await call("GET", "/rides/active", { token });
    assert.equal(active.body.scooter.price, "0.35");
    await AppDataSource.getRepository("Ride").update(active.body.id, {
        startTime: new Date(Date.now() - 2.5 * 60000),
    });

    assert.equal((await call("POST", "/rides/end", { token, body: { endLocation: "Atlantis" } })).status, 400);
    const ended = await call("POST", "/rides/end", { token, body: { endLocation: "Skenderija" } });
    assert.deepEqual([ended.body.ride.duration, ended.body.ride.totalCost], [3, 1.05]);

    const scooter = await repo.findOneBy({ id });
    assert.deepEqual(
        [scooter.current_location, scooter.battery_level, scooter.status],
        ["Skenderija", 13, "maintenance"]
    );
});

test("admins manage the fleet but not scooters in use", async () => {
    const admin = await newUser("fleet");
    await AppDataSource.getRepository("User").update(admin.id, { role: "admin" });
    const { token } = admin;
    const path = "/admindashboard/scooters";
    const body = { name: "New", current_location: "Otoka", price: 0.4, battery_level: 80, status: "available" };

    for (const bad of [{ name: " " }, { current_location: "X" }, { price: -1 }, { battery_level: 101 }, { status: "in_use" }]) {
        assert.equal((await call("POST", path, { token, body: { ...body, ...bad } })).status, 400);
    }
    const { status, body: created } = await call("POST", path, { token, body: { ...body, id: 9999 } });
    assert.equal(status, 201);
    assert.notEqual(created.id, 9999);

    const zones = await call("GET", "/zones");
    assert.ok(zones.body.find((z) => z.name === "Otoka").scooters.some((s) => s.id === created.id));

    await call("POST", "/rides/start", { token, body: { scooterId: created.id } });
    assert.equal((await call("PUT", `${path}/${created.id}`, { token, body })).status, 400);
    assert.equal((await call("DELETE", `${path}/${created.id}`, { token })).status, 400);
    await call("POST", "/rides/end", { token, body: {} });

    const updated = await call("PUT", `${path}/${created.id}`, { token, body: { ...body, name: "Renamed" } });
    assert.equal(updated.body.name, "Renamed");
    assert.equal((await call("DELETE", `${path}/${created.id}`, { token })).status, 200);
    assert.equal((await call("DELETE", `${path}/${created.id}`, { token })).status, 404);
    assert.equal((await call("GET", "/admindashboard", { token })).body.mostPopularLocation, "Otoka");
});

test("simultaneous starts create one ride", async () => {
    const [a, b] = [await newUser("racer1"), await newUser("racer2")];
    const [s1, s2, s3] = [await newScooter(), await newScooter(), await newScooter()];
    const start = (user, scooter) =>
        call("POST", "/rides/start", { token: user.token, body: { scooterId: scooter.id } });
    const statuses = async (...calls) => (await Promise.all(calls)).map((r) => r.status).sort();

    assert.deepEqual(await statuses(start(a, s1), start(b, s1)), [201, 400]);
    await Promise.all([a, b].map((u) => call("POST", "/rides/end", { token: u.token, body: {} })));
    assert.deepEqual(await statuses(start(a, s2), start(a, s3)), [201, 400]);
});

test("admin access follows the database and keeps rides of deleted users", async () => {
    const admin = await newUser("admin");
    const user = await newUser("member");
    const scooter = await newScooter();
    const users = AppDataSource.getRepository("User");
    const remove = () => call("DELETE", `/admindashboard/users/${user.id}`, { token: admin.token });

    assert.equal((await call("GET", "/admindashboard", { token: admin.token })).status, 403);
    await users.update(admin.id, { role: "admin" });
    assert.equal((await call("GET", "/admindashboard", { token: admin.token })).status, 200);
    assert.equal((await call("DELETE", "/admindashboard/users/abc", { token: admin.token })).status, 400);

    await call("POST", "/rides/start", { token: user.token, body: { scooterId: scooter.id } });
    assert.equal((await remove()).status, 400);
    await call("POST", "/rides/end", { token: user.token, body: {} });
    assert.equal((await remove()).status, 200);

    const rides = await call("GET", "/admindashboard/rides", { token: admin.token });
    const kept = rides.body.find((r) => r.scooterId === scooter.id);
    assert.equal(kept.user, null);
    assert.equal(
        (await call("POST", "/rides/start", { token: user.token, body: { scooterId: scooter.id } })).status,
        401
    );

    await users.update(admin.id, { role: "user" });
    assert.equal((await call("GET", "/admindashboard", { token: admin.token })).status, 403);
});

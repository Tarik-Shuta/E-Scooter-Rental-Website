import { AppDataSource } from "../config/data-source.js";
import { Ride } from "../entity/Ride.schema.js";
import { Scooter } from "../entity/Scooter.schema.js";
import { User } from "../entity/User.schema.js";
import { ZONES, isZone } from "../config/zones.js";

const rideRepo = () => AppDataSource.getRepository(Ride);

const DEFAULT_LOCATION = ZONES[0].name;
// Below this charge a scooter leaves the map until an admin charges it.
const MIN_BATTERY = 15;

const fail = (status, message) => Object.assign(new Error(message), { status });

export const startRide = async (req, res) => {
    const scooterId = req.body?.scooterId;
    const userId = req.userId;

    if (!Number.isInteger(scooterId)) {
        return res.status(400).json({ message: "Scooter ID is required" });
    }

    // The row locks stop two requests from starting two rides for one user or on one scooter.
    const ride = await AppDataSource.transaction(async (manager) => {
        const lock = { mode: "pessimistic_write" };

        const user = await manager.findOne(User, { where: { id: userId }, lock });
        if (!user) throw fail(401, "Unauthorized");

        if (await manager.existsBy(Ride, { userId, status: "active" })) {
            throw fail(400, "You already have an active ride");
        }

        const scooter = await manager.findOne(Scooter, { where: { id: scooterId }, lock });
        if (!scooter) throw fail(404, "Scooter not found");
        if (scooter.status !== "available") throw fail(400, `Scooter is ${scooter.status}`);

        await manager.update(Scooter, scooter.id, { status: "in_use" });

        return manager.save(Ride, {
            userId,
            scooterId,
            // Set here, not by the database: a different DB timezone would skew the duration.
            startTime: new Date(),
            startLocation: scooter.current_location || DEFAULT_LOCATION,
            status: "active"
        });
    });

    res.status(201).json({
        message: "Ride started successfully",
        ride: {
            id: ride.id,
            scooterId: ride.scooterId,
            startTime: ride.startTime,
            startLocation: ride.startLocation,
            status: ride.status
        }
    });
};

export const endRide = async (req, res) => {
    const endLocation = req.body?.endLocation;

    if (endLocation !== undefined && !isZone(endLocation)) {
        return res.status(400).json({ message: "Unknown parking zone" });
    }

    const ride = await AppDataSource.transaction(async (manager) => {
        const lock = { mode: "pessimistic_write" };

        const ride = await manager.findOne(Ride, {
            where: { userId: req.userId, status: "active" },
            lock
        });
        if (!ride) throw fail(404, "No active ride found");

        const scooter = await manager.findOne(Scooter, { where: { id: ride.scooterId }, lock });

        ride.endTime = new Date();
        ride.duration = Math.max(1, Math.ceil((ride.endTime - ride.startTime) / 60000));
        ride.totalCost = Number((ride.duration * Number(scooter?.price ?? 0)).toFixed(2));
        ride.endLocation = endLocation || ride.startLocation || DEFAULT_LOCATION;
        ride.status = "completed";
        await manager.save(Ride, ride);

        if (scooter) {
            const battery = Math.max(0, scooter.battery_level - ride.duration);
            await manager.update(Scooter, scooter.id, {
                status: battery < MIN_BATTERY ? "maintenance" : "available",
                current_location: ride.endLocation,
                battery_level: battery
            });
        }

        return ride;
    });

    res.json({
        message: "Ride completed",
        ride: {
            id: ride.id,
            duration: ride.duration,
            totalCost: ride.totalCost,
            endTime: ride.endTime,
            endLocation: ride.endLocation,
            status: ride.status
        }
    });
};

export const getUserRides = async (req, res) => {
    const rides = await rideRepo().find({
        where: { userId: req.userId },
        order: { startTime: "DESC" }
    });

    res.json(rides);
};

export const getActiveRide = async (req, res) => {
    const ride = await rideRepo().findOne({
        where: { userId: req.userId, status: "active" }
    });

    if (!ride) return res.json(null);

    const scooter = await AppDataSource.getRepository(Scooter).findOneBy({ id: ride.scooterId });
    res.json({ ...ride, scooter });
};

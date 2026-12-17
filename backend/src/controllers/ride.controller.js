import { AppDataSource } from "../config/data-source.js";
import { Ride } from "../entity/Ride.schema.js";
import { Scooter } from "../entity/Scooter.schema.js";

const rideRepo = () => AppDataSource.getRepository(Ride);
const scooterRepo = () => AppDataSource.getRepository(Scooter);

const COST_PER_MINUTE = 0.5;

export const startRide = async (req, res) => {
    try {
        const { scooterId } = req.body;
        const userId = req.userId;


        if (!scooterId) {
            return res.status(400).json({ message: "Scooter ID is required" });
        }

        const activeRide = await rideRepo().findOne({
            where: { userId, status: "active" }
        });

        if (activeRide) {
            return res.status(400).json({
                message: "You already have an active ride"
            });
        }

        const scooter = await scooterRepo().findOne({
            where: { id: scooterId }
        });

        if (!scooter) {
            return res.status(404).json({ message: "Scooter not found" });
        }

        if (scooter.status !== "available") {
            return res.status(400).json({
                message: `Scooter is ${scooter.status}`
            });
        }

        const startLocation = scooter.currentLocation || "Ilidza";

        const ride = rideRepo().create({
            userId,
            scooterId,
            startLocation,
            status: "active"
        });

        const resp = await rideRepo().save(ride);
        console.log(resp);

        scooter.status = "in_use";
        await scooterRepo().save(scooter);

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

    } catch (error) {
        console.error("Error starting ride:", error);
        res.status(500).json({
            message: "Error starting ride",
            error: error.message
        });
    }
};

export const endRide = async (req, res) => {
    try {
        const { endLocation } = req.body;
        const userId = req.userId;

        const ride = await rideRepo().findOne({
            where: { userId, status: "active" }
        });

        if (!ride) {
            return res.status(404).json({ message: "No active ride found" });
        }

        const endTime = new Date();
        const startTime = new Date(ride.startTime);
        const durationMinutes = Math.ceil((endTime - startTime) / 60000);
        const duration = Math.max(1, durationMinutes);
        const totalCost = duration * COST_PER_MINUTE;

        const finalEndLocation = endLocation || ride.startLocation || "Ilidza";

        ride.endTime = endTime;
        ride.endLocation = finalEndLocation;
        ride.duration = duration;
        ride.totalCost = totalCost.toString();
        ride.status = "completed";

        await rideRepo().save(ride);

        const scooter = await scooterRepo().findOne({
            where: { id: ride.scooterId }
        });

        if (scooter) {
            scooter.status = "available";
            scooter.currentLocation = finalEndLocation;
            scooter.batteryLevel = Math.max(0, scooter.batteryLevel - duration);
            await scooterRepo().save(scooter);
        }

        res.json({
            message: "Ride completed",
            ride: {
                id: ride.id,
                duration: ride.duration,
                totalCost: totalCost,
                endTime: ride.endTime,
                endLocation: ride.endLocation,
                status: ride.status
            }
        });

    } catch (error) {
        console.error("Error ending ride:", error);
        res.status(500).json({
            message: "Error ending ride",
            error: error.message
        });
    }
};


export const getUserRides = async (req, res) => {
    try {
        const userId = req.userId;

        const rides = await rideRepo().find({
            where: { userId },
            order: { startTime: "DESC" }
        });
        const formattedRides=rides.map((ride) => ({
            ...ride,
                endLocation: ride.endLocation || ride.startLocation || "Ilidza"
        }))

        res.json(rides);

    } catch (error) {
        console.error("Error fetching rides:", error);
        res.status(500).json({
            message: "Error fetching rides",
            error: error.message
        });
    }
};


export const getActiveRide = async (req, res) => {
    try {
        const userId = req.userId;

        const ride = await rideRepo().findOne({
            where: { userId, status: "active" }
        });

        res.json(ride || null);

    } catch (error) {
        console.error("Error fetching active ride:", error);
        res.status(500).json({
            message: "Error fetching active ride",
            error: error.message
        });
    }
};
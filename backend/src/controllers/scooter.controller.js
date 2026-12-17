import { Not } from "typeorm";
import { AppDataSource } from "../config/data-source.js";
import { ZONES, isZone } from "../config/zones.js";
import { Scooter } from "../entity/Scooter.schema.js";

const scooterRepo = () => AppDataSource.getRepository(Scooter);

// Returns only known fields, so a request cannot set the id or mark a scooter as in use.
const parseScooter = (body) => {
    const { name, current_location, price, battery_level, status } = body ?? {};

    if (typeof name !== "string" || !name.trim() || name.trim().length > 50) {
        return { error: "Name must be 1 to 50 characters" };
    }
    if (!isZone(current_location)) return { error: "Unknown parking zone" };
    if (typeof price !== "number" || !(price >= 0.01 && price <= 10)) {
        return { error: "Price must be between 0.01 and 10 per minute" };
    }
    if (!Number.isInteger(battery_level) || battery_level < 0 || battery_level > 100) {
        return { error: "Battery must be between 0 and 100" };
    }
    if (!["available", "maintenance"].includes(status)) return { error: "Invalid status" };

    return { values: { name: name.trim(), current_location, price, battery_level, status } };
};

export const getZones = async (req, res) => {
    const scooters = await scooterRepo().find({
        where: { status: "available" },
        order: { battery_level: "DESC", id: "ASC" }
    });

    res.json(ZONES.map((zone) => ({
        ...zone,
        scooters: scooters.filter((scooter) => scooter.current_location === zone.name)
    })));
};

export const getAllScooters = async (req, res) => {
    res.json(await scooterRepo().find({ order: { id: "ASC" } }));
};

export const createScooter = async (req, res) => {
    const { values, error } = parseScooter(req.body);
    if (error) return res.status(400).json({ message: error });

    res.status(201).json(await scooterRepo().save(values));
};

// The status check is part of the write, so a ride that starts at the same moment is safe.
const notInUse = (id) => ({ id, status: Not("in_use") });

const rejectUnchanged = async (id, res) =>
    (await scooterRepo().existsBy({ id }))
        ? res.status(400).json({ message: "Scooter is in use" })
        : res.status(404).json({ message: "Scooter not found" });

export const updateScooter = async (req, res) => {
    const id = Number(req.params.id);
    const { values, error } = parseScooter(req.body);
    if (error) return res.status(400).json({ message: error });

    const { affected } = await scooterRepo().update(notInUse(id), values);
    if (!affected) return rejectUnchanged(id, res);

    res.json(await scooterRepo().findOneBy({ id }));
};

export const deleteScooter = async (req, res) => {
    const id = Number(req.params.id);

    const { affected } = await scooterRepo().delete(notInUse(id));
    if (!affected) return rejectUnchanged(id, res);

    res.json({ success: true, message: "Scooter deleted successfully" });
};

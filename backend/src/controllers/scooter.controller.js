import { AppDataSource } from "../config/data-source.js";
import { Scooter } from "../entity/Scooter.schema.js";

const getScooterRepo = () => AppDataSource.getRepository(Scooter);

export const createScooter = async (req, res) => {
    try {
        const repo = getScooterRepo();
        const scooter = repo.create(req.body);
        await repo.save(scooter);
        res.status(201).json(scooter);
    } catch (error) {
        res.status(500).json({ message: "Error creating scooter", error: error.message });
    }
};

export const getAllScooters = async (req, res) => {
    try {
        const repo = getScooterRepo();
        const scooters = await repo.find();
        res.json(scooters);
    } catch (error) {
        res.status(500).json({ message: "Error fetching scooters", error: error.message });
    }
};

export const getAvailableScooters = async (req, res) => {
    try {
        const repo = getScooterRepo();
        const scooters = await repo.find({
            where: { status: "available" }
        });
        res.json(scooters);
    } catch (error) {
        res.status(500).json({ message: "Error fetching available scooters", error: error.message });
    }
};

export const getScooterById = async (req, res) => {
    try {
        const repo = getScooterRepo();
        const scooter = await repo.findOne({
            where: { id: parseInt(req.params.id) }
        });

        if (!scooter) {
            return res.status(404).json({ message: "Scooter not found" });
        }

        res.json(scooter);
    } catch (error) {
        res.status(500).json({ message: "Error fetching scooter", error: error.message });
    }
};

export const updateScooter = async (req, res) => {
    try {
        const repo = getScooterRepo();
        const scooter = await repo.findOne({
            where: { id: parseInt(req.params.id) }
        });

        if (!scooter) {
            return res.status(404).json({ message: "Scooter not found" });
        }

        repo.merge(scooter, req.body);
        await repo.save(scooter);
        res.json(scooter);
    } catch (error) {
        res.status(500).json({ message: "Error updating scooter", error: error.message });
    }
};

export const deleteScooter = async (req, res) => {
    try {
        const repo = getScooterRepo();
        const scooter = await repo.findOne({
            where: { id: parseInt(req.params.id) }
        });

        if (!scooter) {
            return res.status(404).json({ message: "Scooter not found" });
        }

        await repo.remove(scooter);
        res.json({ message: "Scooter deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting scooter", error: error.message });
    }
};
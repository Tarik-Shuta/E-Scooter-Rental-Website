import express from "express";
import { getZones } from "../controllers/scooter.controller.js";

const router = express.Router();

// Public, so visitors can see where scooters are before they sign up.
router.get("/", getZones);

export default router;

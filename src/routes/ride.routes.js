import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
    startRide,
    endRide,
    getUserRides,
    getActiveRide
} from "../controllers/ride.controller.js";

const router = express.Router();


router.get("/active", authMiddleware, getActiveRide);

router.post("/start", authMiddleware, startRide);

router.post("/end", authMiddleware, endRide);

router.get("/history", authMiddleware, getUserRides);

export default router;
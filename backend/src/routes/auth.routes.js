import express from "express";
import { signup, login, demoStatus, demoLogin } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { AppDataSource } from "../config/data-source.js";
import { User } from "../entity/User.schema.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/demo", demoStatus);
router.post("/demo", demoLogin);

router.get("/profile", authMiddleware, async (req, res) => {
    const user = await AppDataSource.getRepository(User).findOne({
        where: { id: req.userId },
        select: { id: true, email: true, name: true },
    });

    res.json(user);
});

export default router;

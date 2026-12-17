import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/data-source.js";
import { noteDemoActivity } from "../demo.js";
import { User } from "../entity/User.schema.js";

export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const { userId, demo } = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
        req.userId = userId;
        req.isDemo = demo === true;
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }

    if (req.isDemo) noteDemoActivity();
    next();
};

// Reads the role from the database so demoted or deleted admins lose access immediately.
export const adminMiddleware = async (req, res, next) => {
    const isAdmin = await AppDataSource.getRepository(User).existsBy({
        id: req.userId,
        role: "admin"
    });

    if (!isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
    }

    next();
};

export const requireAdmin = [authMiddleware, adminMiddleware];

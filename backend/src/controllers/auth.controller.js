import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/data-source.js";
import { DEMO_LOGINS, isDemoEmail, isDemoMode, refreshDemo } from "../demo.js";
import { User } from "../entity/User.schema.js";

const MIN_PASSWORD_LENGTH = 6;
const UNIQUE_VIOLATION = "23505";
const MAX_FAILED_LOGINS = 10;

// Failed logins per user id, forgotten every 15 minutes.
// shortcut: kept in memory, move to the database if the API ever runs on more than one instance.
const failedLogins = new Map();
setInterval(() => failedLogins.clear(), 15 * 60_000).unref();

const userRepo = () => AppDataSource.getRepository(User);

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

const normalizeEmail = (email) => email.trim().toLowerCase();

const sendSession = (res, user, claims) => {
    const token = jwt.sign({ userId: user.id, ...claims }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({
        token,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
        }
    });
};

export const signup = async (req, res) => {
    const { email, password, name } = req.body ?? {};

    if (!isFilled(name)) {
        return res.status(400).json({ message: "Please enter a valid name." });
    }
    if (!isFilled(email) || !email.includes("@")) {
        return res.status(400).json({ message: "Please enter a valid email." });
    }
    // Demo accounts are recognised by their address, so nobody may register one.
    if (isDemoEmail(normalizeEmail(email))) {
        return res.status(400).json({ message: "This email address is reserved" });
    }
    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({
            message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
        });
    }

    const hashed = await bcrypt.hash(password, 10);

    try {
        await userRepo().insert({ email: normalizeEmail(email), password: hashed, name: name.trim() });
    } catch (error) {
        if (error.driverError?.code === UNIQUE_VIOLATION) {
            return res.status(400).json({ message: "An account with this email already exists" });
        }
        throw error;
    }

    res.status(201).json({ message: "User created" });
};

export const login = async (req, res) => {
    const { email, password } = req.body ?? {};

    // TypeORM ignores undefined in `where`, so a missing email would match the first user.
    if (!isFilled(email) || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await userRepo().findOne({ where: { email: normalizeEmail(email) } });
    if (!user) return res.status(401).json({ message: "Wrong email or password" });

    // Counted before the slow check, so parallel guesses can't slip past the limit.
    const failures = failedLogins.get(user.id) ?? 0;
    if (failures >= MAX_FAILED_LOGINS) {
        return res.status(429).json({ message: "Too many failed attempts. Try again in 15 minutes." });
    }
    failedLogins.set(user.id, failures + 1);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Wrong email or password" });

    failedLogins.delete(user.id);
    sendSession(res, user);
};

export const demoStatus = (req, res) => {
    res.json({ enabled: isDemoMode() });
};

export const demoLogin = async (req, res) => {
    if (!isDemoMode()) return res.status(404).json({ message: "Not found" });

    const role = req.body?.role;
    if (role !== "rider" && role !== "admin") {
        return res.status(400).json({ message: "Invalid demo role" });
    }

    await refreshDemo();
    const user = await userRepo().findOneBy({ email: DEMO_LOGINS[role] });
    if (!user) return res.status(503).json({ message: "The demo is not ready. Try again in a moment." });

    sendSession(res, user, { demo: true });
};

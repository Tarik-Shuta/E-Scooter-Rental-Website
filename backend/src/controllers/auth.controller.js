import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/data-source.js";
import { User } from "../entity/User.schema.js";

const MIN_PASSWORD_LENGTH = 6;
const UNIQUE_VIOLATION = "23505";

const userRepo = () => AppDataSource.getRepository(User);

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

const normalizeEmail = (email) => email.trim().toLowerCase();

export const signup = async (req, res) => {
    const { email, password, name } = req.body ?? {};

    if (!isFilled(name)) {
        return res.status(400).json({ message: "Please enter a valid name." });
    }
    if (!isFilled(email) || !email.includes("@")) {
        return res.status(400).json({ message: "Please enter a valid email." });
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

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Wrong email or password" });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });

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

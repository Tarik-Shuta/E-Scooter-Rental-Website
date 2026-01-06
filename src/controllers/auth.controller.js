import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/data-source.js";
import { User } from "../entity/User.schema.js";

const userRepo = () => AppDataSource.getRepository(User);

export const signup = async (req, res) => {
    const { email, password, name } = req.body;

    if(!name || !password || !name.trim()) {
        return res.status(400).json({
            message: "Please enter a valid name."
        })
    }

    const existing = await userRepo().findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: "User exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = userRepo().create({
        email,
        password: hashed,
        name,
    });

    await userRepo().save(user);

    res.status(201).json({ message: "User created" });
};

export const login = async (req, res) => {
    const { email, password } = req.body;

    const user = await userRepo().findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });


    const token = jwt.sign(
        { userId: user.id , role: user.role },

        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    res.json({ token, user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
        }
    });
};
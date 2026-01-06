import express from "express";
import cors from "cors";
import { AppDataSource } from "./config/data-source.js";
import authRoutes from "./routes/auth.routes.js";
import scooterRoutes from "./routes/scooter.routes.js";
import rideRoutes from "./routes/ride.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

app.use(cors({
    //origin: "http://localhost:5173",
    origin:"*",
    credentials: true
}));

app.use(express.json());

app.get("/api/test", (req, res) => {
    res.json({
        status: "dobar",
        message: "Backend is running",
    });
});

AppDataSource.initialize()
    .then(() => {
        console.log("Database connected");

        app.use("/api/auth", authRoutes);
        app.use("/api/scooters", scooterRoutes);
        app.use('/api/admindashboard', adminRoutes);
        app.use('/api/rides', rideRoutes);


        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Backend running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Database error:", err);
        process.exit(1);
    });
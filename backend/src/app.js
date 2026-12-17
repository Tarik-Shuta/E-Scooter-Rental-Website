import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import zoneRoutes from "./routes/zone.routes.js";
import rideRoutes from "./routes/ride.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get(["/api/health", "/api/test"], (req, res) => {
    res.json({ status: "ok", message: "Backend is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/zones", zoneRoutes);
app.use("/api/admindashboard", adminRoutes);
app.use("/api/rides", rideRoutes);

app.use((req, res) => {
    res.status(404).json({ message: "Not found" });
});

// Express 5 forwards rejected async handlers here, so controllers need no try/catch.
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
});

export default app;

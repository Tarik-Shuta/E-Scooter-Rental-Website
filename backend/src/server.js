import { AppDataSource } from "./config/data-source.js";
import app from "./app.js";
import { isDemoMode, refreshDemo } from "./demo.js";

AppDataSource.initialize()
    .then(async () => {
        console.log("Database connected");
        if (isDemoMode()) await refreshDemo();

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Backend running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Database error:", err);
        process.exit(1);
    });

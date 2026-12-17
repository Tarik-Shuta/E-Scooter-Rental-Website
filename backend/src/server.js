import { AppDataSource } from "./config/data-source.js";
import app from "./app.js";

AppDataSource.initialize()
    .then(async () => {
        // Supabase exposes tables without row-level security through its public API.
        // This server connects as the table owner, so the setting does not affect it.
        for (const { tablePath } of AppDataSource.entityMetadatas) {
            await AppDataSource.query(`ALTER TABLE ${tablePath} ENABLE ROW LEVEL SECURITY`);
        }
        console.log("Database connected");

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Backend running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Database error:", err);
        process.exit(1);
    });

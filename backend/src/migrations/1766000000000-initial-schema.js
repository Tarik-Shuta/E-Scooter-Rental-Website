// IF NOT EXISTS, because databases from before migrations already have these tables.
export class InitialSchema1766000000000 {
    name = "InitialSchema1766000000000";

    async up(queryRunner) {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "users" (
                "id" SERIAL NOT NULL,
                "role" character varying NOT NULL DEFAULT 'user',
                "email" character varying NOT NULL,
                "password" character varying NOT NULL,
                "name" character varying,
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            );
            CREATE TABLE IF NOT EXISTS "scooters" (
                "id" SERIAL NOT NULL,
                "name" character varying,
                "status" character varying NOT NULL DEFAULT 'available',
                "price" numeric(10,2) NOT NULL DEFAULT '0.5',
                "current_location" character varying,
                "battery_level" integer NOT NULL DEFAULT '100',
                CONSTRAINT "PK_08c58541cf6119fc037c1375fce" PRIMARY KEY ("id")
            );
            CREATE TABLE IF NOT EXISTS "rides" (
                "id" SERIAL NOT NULL,
                "userId" integer,
                "scooterId" integer NOT NULL,
                "startTime" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "endTime" TIMESTAMP WITH TIME ZONE,
                "startLocation" character varying,
                "endLocation" character varying,
                "duration" integer NOT NULL DEFAULT '0',
                "totalCost" numeric(10,2) NOT NULL DEFAULT '0',
                "status" character varying NOT NULL DEFAULT 'active',
                CONSTRAINT "PK_ca6f62fc1e999b139c7f28f07fd" PRIMARY KEY ("id"),
                CONSTRAINT "FK_0023f8784105268f52413528568" FOREIGN KEY ("userId")
                    REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION
            );
            CREATE INDEX IF NOT EXISTS "IDX_0023f8784105268f5241352856" ON "rides" ("userId");
        `);
        // Supabase exposes tables without row-level security through its public API.
        // This server connects as the table owner, so the setting does not affect it.
        for (const table of ["users", "scooters", "rides", "migrations"]) {
            await queryRunner.query(`ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY`);
        }
    }

    async down(queryRunner) {
        await queryRunner.query('DROP TABLE "rides", "scooters", "users"');
    }
}

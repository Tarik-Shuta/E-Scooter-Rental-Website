import "dotenv/config";
import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entity/User.schema.js";
import { Scooter } from "../entity/Scooter.schema.js";
import { Ride } from "../entity/Ride.schema.js";

console.log("DB port read:", process.env.DB_PORT);

export const AppDataSource = new DataSource({

    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    synchronize: true,
    logging: false,
    entities: [User,Scooter, Ride],
});

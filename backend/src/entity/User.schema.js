import { EntitySchema } from "typeorm";

export const User = new EntitySchema({
    name: "User",
    tableName: "users",
    columns: {
        id: {
            type: Number,
            primary: true,
            generated: true,
        },
        role:{
            type: String,
            enum: ["user", "admin"],
            default: "user",
        },
        email: {
            type: String,
            unique: true,
        },
        password: {
            type: String,
        },
        name: {
            type: String,
            nullable: true,
        },
    },
    relations: {
        rides: {
            type: "one-to-many",
            target: "Ride",
            inverseSide: "user"
        }
    }
});



import { EntitySchema } from "typeorm";

export const Ride = new EntitySchema({
    name: "Ride",
    tableName: "rides",
    columns: {
        id: {
            type: Number,
            primary: true,
            generated: true,
        },
        userId: {
            type: Number,
            nullable: true,
        },
        scooterId: {
            type: Number,
            nullable: false,
        },
        startTime: {
            type: "timestamptz",
            createDate: true,
        },
        endTime: {
            type: "timestamptz",
            nullable: true,
        },
        startLocation: {
            type: String,
            nullable: true,
        },
        endLocation: {
            type: String,
            nullable: true,
        },
        duration: {
            type: Number,
            nullable: false,
            default: 0,
        },
        totalCost: {
            type: "decimal",
            precision: 10,
            scale: 2,
            default: 0,
        },
        status: {
            type: String,
            default: "active",
        },
    },
    indices: [{ columns: ["userId"] }],
    relations: {
        user: {
            type: "many-to-one",
            target: "User",
            joinColumn: {
                name: "userId",
                referencedColumnName: "id",
            },
            inverseSide: "rides",
            onDelete: "SET NULL",
        },
    },
});

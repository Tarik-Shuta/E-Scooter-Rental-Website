import { EntitySchema } from "typeorm";

export const Scooter =new EntitySchema({
    name: "Scooter",
    tableName: "scooters",
    columns: {
        id:{
            type: Number,
            primary: true,
            generated: true,
        },
        name:{
            type: String,
            nullable: true,
        },
        status:{
            type: String,
            default: 'available',
        },
        price:{
            type: "decimal",
            precision: 10,
            scale:2,
            default: () => "0.5", // As SQL, because TypeORM sees a difference in every migration otherwise.
        },
        current_location:{
            type: String,
            nullable: true,
        },
        battery_level:{
            type: Number,
            default:100,
        },

    }
});
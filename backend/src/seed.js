import { AppDataSource } from "./config/data-source.js";
import { fleet } from "./demo.js";
import { Scooter } from "./entity/Scooter.schema.js";

await AppDataSource.initialize();
const scooters = AppDataSource.getRepository(Scooter);

if (await scooters.count()) {
    console.log("Scooters already exist, nothing added");
} else {
    const scootersToAdd = fleet();
    await scooters.insert(scootersToAdd);
    console.log(`Added ${scootersToAdd.length} scooters`);
}

await AppDataSource.destroy();

import { AppDataSource } from "./config/data-source.js";
import { Scooter } from "./entity/Scooter.schema.js";

// Scooters are named after rivers in Bosnia and Herzegovina.
const FLEET = {
    "Ilidža": ["Bosna", "Željeznica", "Neretva"],
    "Nedžarići": ["Una"],
    "Dobrinja": ["Drina", "Vrbas"],
    "Otoka": ["Sana", "Lašva"],
    "Grbavica": ["Spreča", "Tara"],
    "Vilsonovo": ["Miljacka"],
    "Marijin Dvor": ["Sutjeska", "Krivaja", "Rama"],
    "Skenderija": ["Pliva"],
    "Baščaršija": ["Ukrina", "Fojnica", "Trebišnjica"],
};

await AppDataSource.initialize();
const scooters = AppDataSource.getRepository(Scooter);

if (await scooters.count()) {
    console.log("Scooters already exist, nothing added");
} else {
    const fleet = Object.entries(FLEET).flatMap(([current_location, names]) =>
        names.map((name) => ({ name, current_location }))
    );
    await scooters.insert(fleet.map((scooter, i) => ({ ...scooter, battery_level: 100 - ((i * 17) % 60) })));
    console.log(`Added ${fleet.length} scooters`);
}

await AppDataSource.destroy();

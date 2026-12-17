// Parking zones in Sarajevo. Scooters are picked up and dropped off here; coordinates are approximate.
export const ZONES = [
    { name: "Ilidža", lng: 18.3103, lat: 43.8296 },
    { name: "Nedžarići", lng: 18.3405, lat: 43.8385 },
    { name: "Dobrinja", lng: 18.3527, lat: 43.8283 },
    { name: "Otoka", lng: 18.364, lat: 43.8486 },
    { name: "Grbavica", lng: 18.3905, lat: 43.8505 },
    { name: "Vilsonovo", lng: 18.399, lat: 43.8535 },
    { name: "Marijin Dvor", lng: 18.4065, lat: 43.8565 },
    { name: "Skenderija", lng: 18.4135, lat: 43.8555 },
    { name: "Baščaršija", lng: 18.4313, lat: 43.8597 },
];

export const isZone = (name) => ZONES.some((zone) => zone.name === name);

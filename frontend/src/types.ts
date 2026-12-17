export interface User {
    id: number;
    email: string;
    name: string | null;
    role: "user" | "admin";
}

export interface Scooter {
    id: number;
    name: string | null;
    status: "available" | "in_use" | "maintenance";
    /** Per minute. Postgres decimals arrive as strings. */
    price: string;
    battery_level: number;
    current_location: string | null;
}

export interface Zone {
    name: string;
    lng: number;
    lat: number;
    scooters: Scooter[];
}

export interface Ride {
    id: number;
    scooterId: number;
    startTime: string;
    endTime: string | null;
    startLocation: string | null;
    endLocation: string | null;
    duration: number;
    totalCost: string;
    status: "active" | "completed";
}

export interface ActiveRide extends Ride {
    scooter: Scooter | null;
}

export interface AdminRide extends Ride {
    user: Pick<User, "id" | "email" | "name"> | null;
}

export interface AdminStats {
    totalUsers: number;
    totalRides: number;
    activeRides: number;
    totalRevenue: number;
    averageDuration: number;
    mostPopularLocation: string | null;
}

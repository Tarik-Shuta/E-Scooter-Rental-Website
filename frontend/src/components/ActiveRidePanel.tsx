import { useEffect, useState } from "react";
import API, { getErrorMessage } from "../services/api.ts";
import type { ActiveRide, Ride, Zone } from "../types.ts";
import { formatCurrency } from "../utils/format.ts";
import Notice from "./Notice.tsx";

interface ActiveRidePanelProps {
    ride: ActiveRide;
    zones: Zone[];
    dropOff: string | null;
    onDropOffChange: (zone: string) => void;
    onEnded: (ride: Ride) => void;
}

const pad = (value: number) => String(value).padStart(2, "0");

function ActiveRidePanel({ ride, zones, dropOff, onDropOffChange, onEnded }: ActiveRidePanelProps) {
    const [now, setNow] = useState(() => Date.now());
    const [ending, setEnding] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    const seconds = Math.max(0, Math.floor((now - new Date(ride.startTime).getTime()) / 1000));
    // Same rule as the backend, which sets the final price: every started minute counts.
    const cost = Math.max(1, Math.ceil(seconds / 60)) * Number(ride.scooter?.price ?? 0);

    const endRide = async () => {
        setError("");
        setEnding(true);
        try {
            const { data } = await API.post("/rides/end", { endLocation: dropOff });
            onEnded({ ...ride, ...data.ride });
        } catch (err) {
            setError(getErrorMessage(err, "Could not end the ride. Try again."));
            setEnding(false);
        }
    };

    return (
        <section className="appear space-y-6">
            <h1 className="text-3xl">Riding {ride.scooter?.name ?? `scooter ${ride.scooterId}`}</h1>

            <div className="rounded-xl bg-priority text-ink p-5">
                <p role="timer" className="font-sign text-6xl font-bold tabular-nums">
                    {seconds >= 3600 && `${Math.floor(seconds / 3600)}:`}
                    {pad(Math.floor(seconds / 60) % 60)}:{pad(seconds % 60)}
                </p>
                <p className="mt-2 text-lg">
                    <strong className="tabular-nums">{formatCurrency(cost)}</strong> so far, from {ride.startLocation}
                </p>
            </div>

            <div>
                <label htmlFor="drop-off" className="mb-1 block font-semibold">Where are you parking?</label>
                <select
                    id="drop-off"
                    value={dropOff ?? ""}
                    onChange={(e) => onDropOffChange(e.target.value)}
                    className="field"
                >
                    <option value="" disabled>Choose a zone here or on the map</option>
                    {zones.map(({ name }) => <option key={name}>{name}</option>)}
                </select>
            </div>

            <Notice text={error} />
            <button type="button" onClick={endRide} disabled={!dropOff || ending} className="btn btn-red w-full">
                {ending ? "Ending ride..." : "End ride"}
            </button>
        </section>
    );
}

export default ActiveRidePanel;

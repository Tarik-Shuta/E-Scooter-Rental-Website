import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi.ts";
import type { Ride } from "../types.ts";
import { formatCurrency, formatDateTime, formatDuration } from "../utils/format.ts";
import Notice from "./Notice.tsx";

function RideHistory() {
    const { data: rides, error } = useApi<Ride[]>("/rides/history");

    if (error) return <Notice text={error} />;
    if (!rides) return <p className="text-muted">Loading your rides...</p>;
    if (rides.length === 0) {
        return (
            <div className="rounded-xl bg-panel p-8">
                <p className="mb-4 text-lg">You haven't taken a ride yet.</p>
                <Link to="/map" className="btn btn-blue">Find a scooter</Link>
            </div>
        );
    }

    const completed = rides.filter((ride) => ride.status === "completed");
    const minutes = completed.reduce((sum, ride) => sum + ride.duration, 0);
    const spent = completed.reduce((sum, ride) => sum + Number(ride.totalCost), 0);

    return (
        <>
            <p className="mb-6 text-lg">
                {completed.length} finished {completed.length === 1 ? "ride" : "rides"}, {formatDuration(minutes)} in
                total, {formatCurrency(spent)} spent.
            </p>
            <ul className="divide-y divide-line border-y border-line">
                {rides.map((ride) => (
                    <li key={ride.id} className="flex items-center justify-between gap-4 py-4">
                        <div>
                            <p className="font-sign text-lg font-semibold">
                                {ride.status === "active"
                                    ? `From ${ride.startLocation}`
                                    : `${ride.startLocation} to ${ride.endLocation}`}
                            </p>
                            <p className="text-muted">{formatDateTime(ride.startTime)}</p>
                        </div>
                        {ride.status === "active" ? (
                            <Link to="/map" className="btn btn-yellow">Riding now</Link>
                        ) : (
                            <div className="text-right tabular-nums">
                                <p className="text-lg font-semibold">{formatCurrency(ride.totalCost)}</p>
                                <p className="text-muted">{formatDuration(ride.duration)}</p>
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}

export default RideHistory;

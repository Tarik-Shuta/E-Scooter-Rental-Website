import Notice from "../../components/Notice.tsx";
import Table from "../../components/Table.tsx";
import { useApi } from "../../hooks/useApi.ts";
import type { AdminRide } from "../../types.ts";
import { formatCurrency, formatDateTime, formatDuration } from "../../utils/format.ts";

function AllRides() {
    const { data: rides, error } = useApi<AdminRide[]>("/admindashboard/rides");

    if (error) return <Notice text={error} />;
    if (!rides) return <p className="text-muted">Loading rides...</p>;
    if (rides.length === 0) return <p className="text-muted">No rides yet. They appear here as soon as someone unlocks a scooter.</p>;

    return (
        <Table headers={["Rider", "From", "To", "Started", "Duration", "Cost"]}>
            {rides.map((ride) => (
                <tr key={ride.id}>
                    <td className="font-semibold">{ride.user ? ride.user.name ?? ride.user.email : "Deleted user"}</td>
                    <td>{ride.startLocation}</td>
                    {ride.status === "active" ? (
                        <>
                            <td><span className="rounded-md bg-priority text-ink px-2 py-1 font-semibold">Riding now</span></td>
                            <td>{formatDateTime(ride.startTime)}</td>
                            <td />
                            <td />
                        </>
                    ) : (
                        <>
                            <td>{ride.endLocation}</td>
                            <td>{formatDateTime(ride.startTime)}</td>
                            <td>{formatDuration(ride.duration)}</td>
                            <td>{formatCurrency(ride.totalCost)}</td>
                        </>
                    )}
                </tr>
            ))}
        </Table>
    );
}

export default AllRides;

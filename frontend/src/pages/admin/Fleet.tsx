import { useState } from "react";
import Battery from "../../components/Battery.tsx";
import ConfirmDelete from "../../components/ConfirmDelete.tsx";
import Notice from "../../components/Notice.tsx";
import ScooterForm from "../../components/ScooterForm.tsx";
import Table from "../../components/Table.tsx";
import { useApi } from "../../hooks/useApi.ts";
import type { Scooter } from "../../types.ts";
import { formatCurrency } from "../../utils/format.ts";

const statuses = {
    available: { label: "Available", className: "bg-go/10 text-go" },
    in_use: { label: "In use", className: "bg-priority text-ink" },
    maintenance: { label: "Maintenance", className: "bg-stop/10 text-stop" },
};

function Fleet() {
    const { data: scooters, error, reload } = useApi<Scooter[]>("/admindashboard/scooters");
    const [editing, setEditing] = useState<Scooter | "new" | null>(null);
    const [deleting, setDeleting] = useState<Scooter | null>(null);

    return (
        <>
            <div className="mb-4 flex items-center justify-between gap-4">
                <p className="text-muted">
                    {scooters ? `${scooters.length} scooters` : !error && "Loading scooters..."}
                </p>
                <button type="button" onClick={() => setEditing("new")} className="btn btn-blue">Add scooter</button>
            </div>
            <Notice text={error} />

            {scooters && (
                <Table headers={["Name", "Zone", "Battery", "Per minute", "Status", "Actions"]}>
                    {scooters.map((scooter) => {
                        const { label, className } = statuses[scooter.status];
                        const name = scooter.name ?? `Scooter ${scooter.id}`;
                        return (
                            <tr key={scooter.id}>
                                <td className="font-semibold">{name}</td>
                                <td>{scooter.current_location}</td>
                                <td><Battery level={scooter.battery_level} /></td>
                                <td>{formatCurrency(scooter.price)}</td>
                                <td><span className={`rounded-md px-2 py-1 font-semibold ${className}`}>{label}</span></td>
                                <td>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setEditing(scooter)}
                                            disabled={scooter.status === "in_use"}
                                            aria-label={`Edit ${name}`}
                                            className="btn btn-plain"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleting(scooter)}
                                            disabled={scooter.status === "in_use"}
                                            aria-label={`Delete ${name}`}
                                            className="btn text-stop"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </Table>
            )}

            {editing && (
                <ScooterForm
                    scooter={editing === "new" ? null : editing}
                    onClose={() => setEditing(null)}
                    onSaved={reload}
                />
            )}
            {deleting && (
                <ConfirmDelete
                    name={deleting.name ?? `scooter ${deleting.id}`}
                    url={`/admindashboard/scooters/${deleting.id}`}
                    onClose={() => setDeleting(null)}
                    onDeleted={reload}
                />
            )}
        </>
    );
}

export default Fleet;

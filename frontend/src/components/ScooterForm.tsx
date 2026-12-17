import { useState } from "react";
import type { FormEvent } from "react";
import { useApi } from "../hooks/useApi.ts";
import API, { getErrorMessage } from "../services/api.ts";
import type { Scooter, Zone } from "../types.ts";
import Dialog from "./Dialog.tsx";
import Notice from "./Notice.tsx";

interface ScooterFormProps {
    /** Null adds a new scooter. */
    scooter: Scooter | null;
    onClose: () => void;
    onSaved: () => void;
}

const labelClass = "block font-semibold";
const fieldClass = "field mt-1 font-normal";

function ScooterForm({ scooter, onClose, onSaved }: ScooterFormProps) {
    const { data: zones, error: zonesError } = useApi<Zone[]>("/zones");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = Object.fromEntries(new FormData(e.currentTarget));
        const body = { ...form, price: Number(form.price), battery_level: Number(form.battery_level) };
        setError("");
        setSaving(true);
        try {
            if (scooter) await API.put(`/admindashboard/scooters/${scooter.id}`, body);
            else await API.post("/admindashboard/scooters", body);
            onSaved();
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, "Could not save the scooter. Try again."));
            setSaving(false);
        }
    };

    return (
        <Dialog title={scooter ? `Edit ${scooter.name ?? "scooter"}` : "Add scooter"} onClose={onClose}>
            {!zones ? (
                <p className="text-muted">{zonesError ?? "Loading zones..."}</p>
            ) : (
                <form id="scooter-form" onSubmit={handleSubmit} className="space-y-4">
                    <label className={labelClass}>
                        Name
                        <input name="name" defaultValue={scooter?.name ?? ""} maxLength={50} required className={fieldClass} />
                    </label>
                    <label className={labelClass}>
                        Zone
                        <select name="current_location" defaultValue={scooter?.current_location ?? undefined} className={fieldClass}>
                            {zones.map(({ name }) => <option key={name}>{name}</option>)}
                        </select>
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                        <label className={labelClass}>
                            Price per minute (€)
                            <input name="price" type="number" min="0.01" max="10" step="0.01" defaultValue={scooter?.price ?? "0.50"} required className={fieldClass} />
                        </label>
                        <label className={labelClass}>
                            Battery (%)
                            <input name="battery_level" type="number" min="0" max="100" defaultValue={scooter?.battery_level ?? 100} required className={fieldClass} />
                        </label>
                    </div>
                    <label className={labelClass}>
                        Status
                        <select name="status" defaultValue={scooter?.status ?? "available"} className={fieldClass}>
                            <option value="available">Available</option>
                            <option value="maintenance">Maintenance</option>
                        </select>
                    </label>
                    <Notice text={error} />
                </form>
            )}
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onClose} className="btn btn-plain">Cancel</button>
                <button form="scooter-form" disabled={!zones || saving} className="btn btn-blue">
                    {saving ? "Saving..." : scooter ? "Save changes" : "Add scooter"}
                </button>
            </div>
        </Dialog>
    );
}

export default ScooterForm;

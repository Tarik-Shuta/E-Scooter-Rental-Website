import { useState } from "react";
import API, { getErrorMessage } from "../services/api.ts";
import Dialog from "./Dialog.tsx";
import Notice from "./Notice.tsx";

interface ConfirmDeleteProps {
    name: string;
    url: string;
    onClose: () => void;
    onDeleted: () => void;
}

function ConfirmDelete({ name, url, onClose, onDeleted }: ConfirmDeleteProps) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const remove = async () => {
        setBusy(true);
        try {
            await API.delete(url);
            onDeleted();
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, "Could not delete. Try again."));
            setBusy(false);
        }
    };

    return (
        <Dialog title={`Delete ${name}?`} onClose={onClose}>
            <p className="mb-4 text-muted">You can't undo this. Past rides stay in the records.</p>
            <Notice text={error} />
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onClose} className="btn btn-plain">Cancel</button>
                <button type="button" onClick={remove} disabled={busy} className="btn btn-red">
                    {busy ? "Deleting..." : "Delete"}
                </button>
            </div>
        </Dialog>
    );
}

export default ConfirmDelete;

import { useEffect, useState } from "react";
import { serverReady } from "../services/api.ts";

/** Explains the wait while the sleeping server starts. Never shows when the server answers quickly. */
function WakeNotice() {
    const [waking, setWaking] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setWaking(true), 1500);
        serverReady.then(() => {
            clearTimeout(timer);
            setWaking(false);
        });
        return () => clearTimeout(timer);
    }, []);

    return (
        <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-30 flex justify-center">
            {waking && (
                <p className="appear max-w-md rounded-xl border border-line bg-panel px-5 py-4 shadow-lg">
                    <strong>Waking up the server.</strong> It sleeps when nobody is visiting, so this can take up to a minute.
                </p>
            )}
        </div>
    );
}

export default WakeNotice;

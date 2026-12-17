import { lazy, Suspense, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ActiveRidePanel from "../components/ActiveRidePanel.tsx";
import Battery from "../components/Battery.tsx";
import Notice from "../components/Notice.tsx";
import { useApi } from "../hooks/useApi.ts";
import { useUser } from "../hooks/useUser.ts";
import API, { getErrorMessage } from "../services/api.ts";
import type { ActiveRide, Ride, Scooter, Zone } from "../types.ts";
import { formatCurrency, formatDuration } from "../utils/format.ts";

// Mapbox is most of the bundle, so it loads after the zone list.
const ZoneMap = lazy(() => import("../components/ZoneMap.tsx"));

const NO_ZONES: Zone[] = [];

// On phones the list is below the map, so a zone picked on the map can open off screen.
const showZone = (element: HTMLElement | null) => element?.scrollIntoView({ block: "nearest" });

function RideMap() {
    const user = useUser();
    const [params, setParams] = useSearchParams();
    const { data: zones = NO_ZONES, error: zonesError, reload: reloadZones } = useApi<Zone[]>("/zones");
    const { data: ride, error: rideError, reload: reloadRide } = useApi<ActiveRide | null>(user && "/rides/active");
    const [receipt, setReceipt] = useState<Ride | null>(null);
    const [unlocking, setUnlocking] = useState<number | null>(null);
    const [error, setError] = useState("");

    const selected = params.get("zone");
    const select = (zone: string | null) => setParams(zone ? { zone } : {}, { replace: true });

    const refresh = () => {
        reloadZones();
        reloadRide();
    };

    const unlock = async (scooter: Scooter) => {
        setError("");
        setUnlocking(scooter.id);
        try {
            await API.post("/rides/start", { scooterId: scooter.id });
            select(null);
        } catch (err) {
            setError(getErrorMessage(err, "Could not unlock the scooter. Try again."));
        } finally {
            setUnlocking(null);
        }
        refresh();
    };

    const handleEnded = (ended: Ride) => {
        setReceipt(ended);
        select(null);
        refresh();
    };

    // The receipt stays up while the finished ride is still being reloaded.
    const renderPanel = () => {
        if (receipt) {
            return (
                <section className="appear space-y-6">
                    <h1 className="text-3xl">Ride finished</h1>
                    <div className="rounded-xl bg-panel p-5">
                        <p className="font-sign text-6xl font-bold tabular-nums">{formatCurrency(receipt.totalCost)}</p>
                        <p className="mt-2 text-lg">
                            {formatDuration(receipt.duration)}, {receipt.startLocation} to {receipt.endLocation}
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button type="button" onClick={() => setReceipt(null)} className="btn btn-blue">Ride again</button>
                        <Link to="/profile" className="btn btn-plain">See all rides</Link>
                    </div>
                </section>
            );
        }

        if (user && ride) {
            return (
                <ActiveRidePanel
                    ride={ride}
                    zones={zones}
                    dropOff={selected}
                    onDropOffChange={select}
                    onEnded={handleEnded}
                />
            );
        }

        // Wait, so someone who is already riding never sees the unlock buttons flash by.
        if (user && ride === undefined && !rideError) return <p className="text-muted">Checking for a ride...</p>;

        return (
            <section>
                <h1 className="text-3xl">Find a scooter</h1>
                <p className="mt-2 mb-5 text-muted">Choose a zone to see what's parked there.</p>
                <div className="mb-4 space-y-3 empty:hidden">
                    <Notice text={error} />
                    <Notice text={zonesError ?? rideError} />
                </div>
                {zones.length === 0 && !zonesError && <p className="text-muted">Loading zones...</p>}
                <ul className="space-y-2">
                    {zones.map(({ name, scooters }) => (
                        <li key={name} ref={name === selected ? showZone : null} className="scroll-my-4">
                            <button
                                type="button"
                                aria-pressed={name === selected}
                                onClick={() => select(name === selected ? null : name)}
                                className="sign text-xl font-semibold"
                            >
                                {name}
                                <span className="tabular-nums">
                                    {scooters.length}<span className="sr-only"> available</span>
                                </span>
                            </button>
                            {name === selected && (
                                <div className="appear px-2 py-2">
                                    {scooters.length === 0 && (
                                        <p className="py-3 text-muted">No scooters here right now. Try a zone nearby.</p>
                                    )}
                                    <ul className="divide-y divide-line">
                                        {scooters.map((scooter) => (
                                            <li key={scooter.id} className="flex items-center justify-between gap-3 py-3">
                                                <div>
                                                    <p className="font-semibold">{scooter.name ?? `Scooter ${scooter.id}`}</p>
                                                    <p className="flex flex-wrap gap-x-4 text-muted">
                                                        <Battery level={scooter.battery_level} />
                                                        {formatCurrency(scooter.price)}/min
                                                    </p>
                                                </div>
                                                {user ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => unlock(scooter)}
                                                        disabled={unlocking !== null}
                                                        aria-label={`Unlock ${scooter.name ?? scooter.id}`}
                                                        className="btn btn-yellow"
                                                    >
                                                        {unlocking === scooter.id ? "Unlocking..." : "Unlock"}
                                                    </button>
                                                ) : (
                                                    <Link
                                                        to="/login"
                                                        state={{ from: `/map?zone=${encodeURIComponent(name)}` }}
                                                        className="btn btn-yellow"
                                                    >
                                                        Log in to unlock
                                                    </Link>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </section>
        );
    };

    return (
        <div className="flex flex-col md:h-[calc(100dvh-4rem)] md:flex-row">
            <title>Map | Urban Move</title>
            <div className="h-[42dvh] shrink-0 bg-panel md:order-2 md:h-auto md:flex-1">
                <Suspense fallback={<p className="grid size-full place-items-center text-muted">Loading map...</p>}>
                    <ZoneMap zones={zones} selected={selected} onSelect={select} />
                </Suspense>
            </div>
            <div className="p-4 sm:p-6 md:w-100 md:overflow-y-auto md:border-r md:border-line">{renderPanel()}</div>
        </div>
    );
}

export default RideMap;

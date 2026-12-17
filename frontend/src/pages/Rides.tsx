import { useCallback, useEffect, useState } from "react";
import API, { getErrorMessage } from "../services/api.ts";
import { formatCurrency } from "../utils/format.ts";

interface Scooter {
    id: number;
    name: string | null;
    status: "available" | "in_use" | "maintenance";
    battery_level: number;
    current_location: string | null;
}
interface Ride {
    id: number;
    scooterId: number;
    startTime: string;
    endTime: string | null;
    startLocation: string | null;
    endLocation: string | null;
    duration: number;
    totalCost: number;
    status: "active" | "completed";
}

function Rides() {
    const [scooters, setScooters] = useState<Scooter[]>([]);
    const [activeRide, setActiveRide] = useState<Ride | null>(null);
    const [loading, setLoading] = useState({
        scooters: true,
        active: true,
        starting: false,
        ending: false
    });
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [selectedScooter, setSelectedScooter] = useState<number | null>(null);

    const fetchScooters = useCallback(async () => {
        try {
            setScooters((await API.get("/scooters/available")).data);
        } catch (err) {
            setError(getErrorMessage(err, "Failed to load scooters"));
        } finally {
            setLoading(prev => ({ ...prev, scooters: false }));
        }
    }, []);

    const fetchActiveRide = useCallback(async () => {
        try {
            setActiveRide((await API.get("/rides/active")).data);
        } catch (err) {
            setError(getErrorMessage(err, "Failed to load your active ride"));
        } finally {
            setLoading(prev => ({ ...prev, active: false }));
        }
    }, []);

    useEffect(() => {
        fetchScooters();
        fetchActiveRide();
    }, [fetchScooters, fetchActiveRide]);

    const refresh = () => {
        setError("");
        setLoading(prev => ({ ...prev, scooters: true, active: true }));
        fetchScooters();
        fetchActiveRide();
    };

    const startRide = async () => {
        setError("");
        setMessage("");
        setLoading(prev => ({ ...prev, starting: true }));
        try {
            const { data } = await API.post("/rides/start", { scooterId: selectedScooter });
            setActiveRide(data.ride);
            setSelectedScooter(null);
        } catch (err) {
            setError(getErrorMessage(err, "Failed to start ride"));
        } finally {
            setLoading(prev => ({ ...prev, starting: false }));
        }
        fetchScooters();
    };

    const endRide = async () => {
        setError("");
        setLoading(prev => ({ ...prev, ending: true }));
        try {
            const { data } = await API.post("/rides/end", {});
            setMessage(`Ride completed! Total cost: ${formatCurrency(data.ride.totalCost)}`);
            setActiveRide(null);
        } catch (err) {
            setError(getErrorMessage(err, "Failed to end ride"));
        } finally {
            setLoading(prev => ({ ...prev, ending: false }));
        }
        fetchScooters();
    };

    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <div className="p-5 max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Your Rides</h1>

            {error && <p role="alert" className="mb-6 rounded-lg bg-red-900 p-3 text-red-200">{error}</p>}
            {message && <p role="status" className="mb-6 rounded-lg bg-green-900 p-3 text-green-200">{message}</p>}

            {loading.active ? (
                <div className="p-5 text-center">
                    <p>Checking for active ride...</p>
                </div>
            ) : activeRide ? (
                <div className="bg-black border border-blue-200 rounded-xl p-6 mb-8">
                    <div className="flex justify-between items-center mb-5">
                        <h2 className="text-2xl font-semibold text-blue-400">
                            Active Ride
                        </h2>
                        <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                            IN PROGRESS
                        </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Scooter</p>
                            <p className="font-semibold">#{activeRide.scooterId}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Started</p>
                            <p className="font-semibold">{formatTime(activeRide.startTime)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 mb-1">From</p>
                            <p className="font-semibold">{activeRide.startLocation || "Unknown"}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Date</p>
                            <p className="font-semibold">{formatDate(activeRide.startTime)}</p>
                        </div>
                    </div>

                    <button
                        onClick={endRide}
                        disabled={loading.ending}
                        className={`w-full py-3 rounded-lg font-bold text-white transition-colors ${
                            loading.ending ? 'bg-red-400' : 'bg-red-500 hover:bg-red-600'
                        }`}
                    >
                        {loading.ending ? "Ending..." : "End Ride"}
                    </button>
                </div>
            ) : (
                <div className="border border-gray-200 rounded-xl p-6 mb-8 shadow-sm">
                    <h2 className="text-2xl font-semibold mb-5">Start New Ride</h2>

                    {loading.scooters ? (
                        <p>Loading scooters...</p>
                    ) : scooters.length === 0 ? (
                        <p className="text-gray-400">No scooters available at the moment.</p>
                    ) : (
                        <>
                            <select
                                aria-label="Scooter"
                                value={selectedScooter ?? ""}
                                onChange={(e) => setSelectedScooter(Number(e.target.value) || null)}
                                className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-black text-white"
                            >
                                <option value="">Select a scooter</option>
                                {scooters.map(scooter => (
                                    <option key={scooter.id} value={scooter.id}>
                                        {scooter.name || `Scooter #${scooter.id}`} • {scooter.battery_level}% battery • {scooter.current_location || "Unknown"}
                                    </option>
                                ))}
                            </select>

                            <button
                                onClick={startRide}
                                disabled={!selectedScooter || loading.starting}
                                className={`w-full py-3 rounded-lg font-bold text-white transition-colors ${
                                    !selectedScooter || loading.starting
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-green-500 hover:bg-green-600'
                                }`}
                            >
                                {loading.starting ? "Starting..." : "Start Ride"}
                            </button>
                        </>
                    )}
                </div>
            )}

            <div className="bg-black border border-gray-200 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-semibold">
                        Available Scooters ({scooters.length})
                    </h2>
                    <button
                        onClick={refresh}
                        disabled={loading.scooters}
                        className="px-4 py-2 border border-gray-300 rounded-lg transition-colors hover:bg-gray-800 disabled:opacity-50"
                    >
                        {loading.scooters ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {scooters.length === 0 ? (
                    <p className="text-gray-400 text-center py-5">
                        No scooters available at the moment.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {scooters.map((scooter) => (
                            <div
                                key={scooter.id}
                                className="border border-gray-300 rounded-lg p-4 bg-black text-white"
                            >
                                <h3 className="text-xl font-bold mb-3">Scooter #{scooter.id}</h3>

                                <p className="font-bold mb-2">
                                    Status:{" "}
                                    <span className={
                                        scooter.status === "available" ? "text-green-400" :
                                            scooter.status === "in_use" ? "text-yellow-400" : "text-red-400"
                                    }>
                                        {scooter.status}
                                    </span>
                                </p>

                                <p className="font-bold mb-2">
                                    Battery: {scooter.battery_level}%
                                </p>

                                <p className="font-bold mb-2">
                                    Location: {scooter.current_location || "Unknown"}
                                </p>

                                {scooter.name && (
                                    <p className="font-bold">
                                        Name: {scooter.name}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Rides;
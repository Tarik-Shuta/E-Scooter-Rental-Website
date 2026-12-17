import Notice from "../../components/Notice.tsx";
import { useApi } from "../../hooks/useApi.ts";
import type { AdminStats } from "../../types.ts";
import { formatCurrency, formatDuration } from "../../utils/format.ts";

function Overview() {
    const { data: stats, error } = useApi<AdminStats>("/admindashboard");

    if (error) return <Notice text={error} />;
    if (!stats) return <p className="text-muted">Loading overview...</p>;

    const details = [
        ["All rides", stats.totalRides],
        ["Registered users", stats.totalUsers],
        ["Average ride", formatDuration(stats.averageDuration)],
        ["Busiest pick-up zone", stats.mostPopularLocation ?? "No rides yet"],
    ];

    return (
        <div className="grid gap-10 lg:grid-cols-2">
            <div className="grid content-start gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-sign p-6 text-white">
                    <p className="text-lg">Revenue</p>
                    <p className="mt-2 font-sign text-5xl font-bold tabular-nums">{formatCurrency(stats.totalRevenue)}</p>
                </div>
                <div className="rounded-xl bg-priority text-ink p-6">
                    <p className="text-lg">Riding now</p>
                    <p className="mt-2 font-sign text-5xl font-bold tabular-nums">{stats.activeRides}</p>
                </div>
            </div>
            <dl className="divide-y divide-line border-y border-line">
                {details.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 py-4 text-lg">
                        <dt className="text-muted">{label}</dt>
                        <dd className="font-semibold tabular-nums">{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

export default Overview;

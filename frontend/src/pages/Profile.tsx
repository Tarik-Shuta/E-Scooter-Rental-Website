import RideHistory from "../components/RideHistory.tsx";
import { useUser } from "../hooks/useUser.ts";
import { clearSession } from "../services/api.ts";

function Profile() {
    const user = useUser();

    return (
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <title>Your account | Urban Move</title>
            <div className="mb-12 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="text-4xl wrap-anywhere">{user?.name ?? "Your account"}</h1>
                    <p className="mt-2 text-lg wrap-anywhere text-muted">{user?.email}</p>
                </div>
                <button type="button" onClick={clearSession} className="btn btn-plain">Log out</button>
            </div>

            <h2 className="mb-3 text-2xl">Your rides</h2>
            <RideHistory />
        </div>
    );
}

export default Profile;

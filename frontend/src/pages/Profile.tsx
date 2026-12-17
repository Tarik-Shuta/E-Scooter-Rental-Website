import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearSession } from "../services/api.ts";
import RideHistory from "../components/RideHistory.tsx";

type User = {
    name?: string;
    email?: string;
};

const tabs = ["personal", "rides", "settings"] as const;

const Profile = () => {
    const navigate = useNavigate();
    const [user] = useState<User>(() => JSON.parse(localStorage.getItem("user") || "{}"));
    const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("personal");

    const handleLogout = () => {
        clearSession();
        navigate("/login");
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-2">My Profile</h1>
            <p className="text-gray-400 mb-6">UrbanMove account details</p>

            <div className="flex gap-6 border-b mb-6">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`rounded-none bg-transparent pb-2 font-medium ${
                            activeTab === tab
                                ? "border-b-2 border-blue-600 text-blue-400"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            <div className="bg-black rounded-xl shadow p-6">
                {activeTab === "personal" && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm text-gray-400">Full Name</p>
                            <p className="text-lg font-medium">{user.name || "Not set"}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Email</p>
                            <p className="text-lg font-medium">{user.email}</p>
                        </div>
                    </div>
                )}

                {activeTab === "rides" && <RideHistory />}

                {activeTab === "settings" && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold">Account Settings</h2>

                        <button
                            onClick={handleLogout}
                            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-medium"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
import React, { useState } from "react";
import {Link, useNavigate} from "react-router-dom";
import API, { getErrorMessage } from "../services/api.ts";

type LoginForm = {
    email: string;
    password: string;
};

function Login() {

    const navigate = useNavigate();
    const [formData, setFormData] = useState<LoginForm>({
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const { data } = await API.post("/auth/login", formData);

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            window.dispatchEvent(new Event("authChange"));
            navigate(data.user.role === "admin" ? "/admindashboard" : "/");
        } catch (err) {
            setError(getErrorMessage(err, "Cannot connect to the server"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center mt-20 px-4">
            <div className="w-full max-w-md bg-gray-800 p-6 rounded-xl shadow-lg text-white">
                <h1 className="text-2xl text-center mb-6">UrbanMove</h1>

                {error && (
                    <div role="alert" className="bg-red-900 p-3 rounded mb-4">{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        aria-label="Email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full p-3 mb-3 bg-gray-900 rounded"
                    />

                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        aria-label="Password"
                        autoComplete="current-password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full p-3 mb-4 bg-gray-900 rounded"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 py-3 rounded font-bold disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="text-center mt-4 text-gray-400">
                    No account?{" "}
                    <Link to="/signup" className="text-blue-400 underline">
                        Create one
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Login;

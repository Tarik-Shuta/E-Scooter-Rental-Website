import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import Notice from "../components/Notice.tsx";
import { useApi } from "../hooks/useApi.ts";
import API, { getErrorMessage, saveSession } from "../services/api.ts";

const copy = {
    login: {
        title: "Log in",
        busy: "Logging in...",
        question: "New to Urban Move?",
        other: { to: "/signup", label: "Create an account" },
    },
    signup: {
        title: "Create your account",
        busy: "Creating account...",
        question: "Already have an account?",
        other: { to: "/login", label: "Log in" },
    },
};

function Auth({ mode }: { mode: keyof typeof copy }) {
    const { title, busy, question, other } = copy[mode];
    const { state } = useLocation();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { data: demo } = useApi<{ enabled: boolean }>(mode === "login" ? "/auth/demo" : null);

    const signIn = async (path: string, body: object) => {
        setError("");
        setLoading(true);
        try {
            if (mode === "signup") await API.post("/auth/signup", body);
            const { data } = await API.post(path, body);
            // GuestOnly moves the user on once the session is saved.
            saveSession(data.token, data.user);
        } catch (err) {
            setError(getErrorMessage(err, "Cannot connect to the server"));
            setLoading(false);
        }
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        signIn("/auth/login", Object.fromEntries(new FormData(e.currentTarget)));
    };

    return (
        <div className="grid min-h-[calc(100dvh-4rem)] place-items-center px-4 py-10">
            <title>{`${title} | Urban Move`}</title>
            <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 sm:p-8">
                <h1 className="mb-6 text-4xl">{title}</h1>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === "signup" && (
                        <label className="block font-semibold">
                            Name
                            <input name="name" autoComplete="name" required className="field mt-1 font-normal" />
                        </label>
                    )}
                    <label className="block font-semibold">
                        Email
                        <input name="email" type="email" autoComplete="email" required className="field mt-1 font-normal" />
                    </label>
                    <label className="block font-semibold">
                        Password
                        <input
                            name="password"
                            type="password"
                            autoComplete={mode === "login" ? "current-password" : "new-password"}
                            minLength={mode === "signup" ? 6 : undefined}
                            aria-describedby={mode === "signup" ? "password-hint" : undefined}
                            required
                            className="field mt-1 font-normal"
                        />
                    </label>
                    {mode === "signup" && <p id="password-hint" className="text-muted">Use at least 6 characters.</p>}

                    <Notice text={error} />
                    <button disabled={loading} className="btn btn-blue w-full">
                        {loading ? busy : mode === "login" ? "Log in" : "Create account"}
                    </button>
                </form>

                <p className="mt-6 text-muted">
                    {question}{" "}
                    <Link to={other.to} state={state} className="font-semibold text-accent underline underline-offset-4">
                        {other.label}
                    </Link>
                </p>

                {demo?.enabled && (
                    <section aria-labelledby="demo-title" className="mt-6 border-t border-line pt-6">
                        <h2 id="demo-title" className="text-2xl">Just looking around?</h2>
                        <p className="mt-1 mb-4 text-muted">Try it without an account. Everyone shares the demo, and its data resets.</p>
                        <div className="grid grid-cols-2 gap-3">
                            {(["rider", "admin"] as const).map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    disabled={loading}
                                    onClick={() => signIn("/auth/demo", { role })}
                                    className="btn btn-accent"
                                >
                                    Demo {role}
                                </button>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

export default Auth;

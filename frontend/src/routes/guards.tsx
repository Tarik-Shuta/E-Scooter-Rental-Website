import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useUser } from "../hooks/useUser.ts";

// These only choose what to show. The backend checks every request itself.

export function RequireUser() {
    return useUser() ? <Outlet /> : <Navigate to="/login" replace />;
}

export function RequireAdmin() {
    const user = useUser();
    if (!user) return <Navigate to="/login" replace />;
    return user.role === "admin" ? <Outlet /> : <Navigate to="/" replace />;
}

/** For login and signup. Signing in sends the user on from here. */
export function GuestOnly() {
    const user = useUser();
    const { state } = useLocation();
    if (!user) return <Outlet />;
    return <Navigate to={state?.from ?? (user.role === "admin" ? "/admin" : "/map")} replace />;
}

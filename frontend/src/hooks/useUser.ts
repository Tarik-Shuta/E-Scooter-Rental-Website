import { useSyncExternalStore } from "react";
import type { User } from "../types.ts";

const subscribe = (onChange: () => void) => {
    window.addEventListener("authChange", onChange);
    window.addEventListener("storage", onChange);
    return () => {
        window.removeEventListener("authChange", onChange);
        window.removeEventListener("storage", onChange);
    };
};

const readUser = () => (localStorage.getItem("token") ? localStorage.getItem("user") : null);

/** The signed-in user, or null. Updates on login, on logout and from other tabs. */
export const useUser = (): User | null => {
    const raw = useSyncExternalStore(subscribe, readUser);
    return raw ? JSON.parse(raw) : null;
};

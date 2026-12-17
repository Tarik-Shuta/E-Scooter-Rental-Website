import { useEffect, useState } from "react";
import API, { getErrorMessage } from "../services/api.ts";

/** Loads a GET endpoint. Pass null to load nothing. `reload` keeps the old data on screen meanwhile. */
export const useApi = <T,>(url: string | null) => {
    const [state, setState] = useState<{ data?: T; error?: string }>({});
    const [version, setVersion] = useState(0);

    useEffect(() => {
        if (!url) return;
        let stale = false;

        API.get<T>(url)
            .then(({ data }) => !stale && setState({ data }))
            .catch((err) => {
                const error = getErrorMessage(err, "Cannot reach the server. Check that it is running, then reload.");
                if (!stale) setState((prev) => ({ ...prev, error }));
            });

        return () => {
            stale = true;
        };
    }, [url, version]);

    return { ...state, reload: () => setVersion((v) => v + 1) };
};

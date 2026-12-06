import { useEffect, useState } from "react";

export type Route = "home" | "app";

const read = (): Route => (window.location.hash.startsWith("#/app") ? "app" : "home");

/** Tiny hash router: `#/app` is the generator, everything else is the landing page. */
export function useHashRoute() {
    const [route, setRoute] = useState<Route>(read);

    useEffect(() => {
        const onChange = () => {
            setRoute(read());
        };
        window.addEventListener("hashchange", onChange);
        return () => window.removeEventListener("hashchange", onChange);
    }, []);

    const navigate = (to: Route) => {
        // Scrolling back to the top happens once the outgoing page has animated away (see App).
        window.location.hash = to === "app" ? "/app" : "/";
    };

    return [route, navigate] as const;
}

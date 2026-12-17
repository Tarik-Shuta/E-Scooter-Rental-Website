import { useEffect, useEffectEvent, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { Zone } from "../types.ts";

const token = import.meta.env.VITE_MAPBOX_TOKEN as string | undefined;
const canShowMap = !!token && mapboxgl.supported();

interface ZoneMapProps {
    zones: Zone[];
    selected: string | null;
    onSelect: (zone: string) => void;
}

function ZoneMap({ zones, selected, onSelect }: ZoneMapProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<mapboxgl.Map | null>(null);
    const pinsRef = useRef(new Map<string, HTMLButtonElement>());
    const handleSelect = useEffectEvent(onSelect);

    useEffect(() => {
        if (!canShowMap || !containerRef.current) return;

        const map = new mapboxgl.Map({
            accessToken: token,
            container: containerRef.current,
            style: "mapbox://styles/mapbox/dark-v11",
            bounds: [[18.295, 43.815], [18.445, 43.872]],
            fitBoundsOptions: { padding: 30 },
        });
        map.addControl(new mapboxgl.NavigationControl({ showCompass: false }));
        mapRef.current = map;

        return () => map.remove();
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;
        const pins = pinsRef.current;

        const markers = zones.map((zone) => {
            // Mapbox positions the outer element with a transform, so the button inside is free to scale.
            const element = document.createElement("div");
            const pin = document.createElement("button");
            pin.type = "button";
            pin.className = "map-pin";
            pin.textContent = String(zone.scooters.length);
            pin.title = zone.name;
            pin.setAttribute("aria-label", `${zone.name}, ${zone.scooters.length} available`);
            pin.addEventListener("click", () => handleSelect(zone.name));
            element.append(pin);
            pins.set(zone.name, pin);
            return new mapboxgl.Marker({ element }).setLngLat([zone.lng, zone.lat]).addTo(map);
        });

        return () => {
            markers.forEach((marker) => marker.remove());
            pins.clear();
        };
    }, [zones]);

    useEffect(() => {
        pinsRef.current.forEach((pin, name) => pin.setAttribute("aria-pressed", String(name === selected)));

        const zone = zones.find(({ name }) => name === selected);
        const map = mapRef.current;
        // Zoom in far enough that the pins in the city centre stop overlapping on phones.
        if (zone && map) {
            map.easeTo({ center: [zone.lng, zone.lat], zoom: Math.max(map.getZoom(), 12.5), duration: 600 });
        }
    }, [zones, selected]);

    if (!canShowMap) {
        return (
            <p className="grid size-full place-items-center p-8 text-center text-muted">
                The map can't load here. You can still pick a zone from the list.
            </p>
        );
    }

    return <div ref={containerRef} className="size-full" />;
}

export default ZoneMap;

import "./VehiclePositionComponent.css";
import { Marker } from "react-leaflet";
import { useQuery } from "@tanstack/react-query";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { BusFront, TramFront } from "lucide-react";
import type { Route } from "../../../models/Route.ts";
import {fetchPosition} from "../../../utils/Fetch.ts";

export interface VehiclePositionComponentProps {
    tripId: string;
    tripLinePoints?: [number, number][];
}

async function fetchRouteDetails(routeName?: string): Promise<Route> {
    if (!routeName) throw new Error("routeName is null");
    const res = await fetch(`http://localhost:8080/api/routes/1:${routeName}`);
    if (!res.ok) throw new Error("Error fetching route details");
    return res.json();
}

const getCustomIcon = (routeMode: string | undefined, size: number) => {
    const iconMarkup = renderToStaticMarkup(
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            {routeMode === "BUS" && <BusFront className="vehicle-position-marker bus-marker bus-marker-focus" size={size} />}
            {routeMode === "TRAM" && <TramFront className="vehicle-position-marker tram-marker tram-marker-focus" size={size} />}
            {/*{!routeMode && <TramFront className="vehicle-position-marker" size={size} />}*/}
        </div>
    );

    return L.divIcon({
        html: iconMarkup,
        className: 'custom-leaflet-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size],
        popupAnchor: [0, -size]
    });
};

function VehiclePositionComponent({ tripId }: VehiclePositionComponentProps) {
    const { data: vehiclePosition } = useQuery({
        queryKey: ["vehiclePosition", tripId],
        queryFn: () => fetchPosition(tripId),
        refetchInterval: 20_000,
        enabled: Boolean(tripId),
    });

    const routeName = vehiclePosition?.routeShortName;

    const { data: routeData } = useQuery({
        queryKey: ["routeDetails", routeName],
        queryFn: () => fetchRouteDetails(routeName),
        enabled: Boolean(routeName),
    });

    if (!vehiclePosition || !vehiclePosition.lat || !vehiclePosition.lon) {
        return null;
    }

    return (
        <Marker
            icon={getCustomIcon(routeData?.mode, 42)}
            position={[vehiclePosition.lat, vehiclePosition.lon]}
        />
    );
}

export default VehiclePositionComponent;
import "./VehiclePositionComponent.css";
import {Marker, Popup} from "react-leaflet";
import {useQuery} from "@tanstack/react-query";
import L from "leaflet";
import {renderToStaticMarkup} from "react-dom/server";
import {BusFront, TramFront, CircleX} from "lucide-react";
import {fetchPosition, fetchRouteDetails} from "../../../utils/Fetch.ts";
import {ICON_CONFIG} from "../../../utils/IconConfig.ts";
import {useMemo, useRef} from "react";

export interface VehiclePositionComponentProps {
    tripId: string;
}

const getCustomIcon = (routeMode: string | undefined, size: number) => {
    const iconMarkup = renderToStaticMarkup(
        <div className="vehicle-position-marker-container">
            {routeMode === "BUS" &&
                <BusFront className="vehicle-position-marker bus-marker bus-marker-focus" size={size}/>}
            {routeMode === "TRAM" &&
                <TramFront className="vehicle-position-marker tram-marker tram-marker-focus" size={size}/>}
            {!routeMode && <CircleX className="vehicle-position-marker unknown-marker" size={size}/>}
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

function VehiclePositionComponent({tripId}: VehiclePositionComponentProps) {
    const markerRef = useRef<L.Marker>(null);

    const {data: vehiclePosition} = useQuery({
        queryKey: ["vehiclePosition", tripId],
        queryFn: () => fetchPosition(tripId),
        refetchInterval: 20_000,
        enabled: Boolean(tripId),
    });

    const routeName = vehiclePosition?.routeShortName;

    const {data: routeData} = useQuery({
        queryKey: ["routeDetails", routeName],
        queryFn: () => fetchRouteDetails(routeName),
        enabled: Boolean(routeName),
    });

    const route = routeData;

    const eventHandlers = useMemo(
        () => ({
            mouseover() {
                if (markerRef.current) {
                    markerRef.current.openPopup();
                }
            },
            mouseout() {
                if (markerRef.current) {
                    markerRef.current.closePopup();
                }
            }
        }),
        []
    );

    if (!vehiclePosition || !vehiclePosition.lat || !vehiclePosition.lon || !route) {
        return null;
    }

    function delayToTimeString(delay: number): string {
        const minutes = Math.floor(Math.abs(delay) / 60).toString();
        const seconds = Math.floor(Math.abs(delay) % 60).toString().padStart(2, '0');
        return minutes + ":" + seconds;
    }

    return (
        <Marker
            ref={markerRef}
            zIndexOffset={900}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(route.mode, ICON_CONFIG.MIDDLE_SIZE)}
            position={[vehiclePosition.lat, vehiclePosition.lon]}>
            <Popup
                closeButton={false}>
                <div className={"vehicle-position-popup-container"}>
                    <span
                        data-testid="vehicle-position-popup-headsign"
                        className={"vehicle-position-popup-headsign"}>
                        {vehiclePosition.headsign}
                    </span>

                    <div
                        data-testid='vehicle-position-popup-number'
                        className={`route-popup-info ${route.shortName.startsWith("N") ? `number_Night_${route.mode}` :
                                    route.shortName.startsWith("T") || (route.shortName.startsWith("9") && route.shortName.length > 1) ? `number_SubTram_${route.mode}` :
                                        route.shortName.startsWith("6") && route.shortName.length > 1 ? `number_Season_${route.mode}` :
                                            `number_${route.mode}`}`}>{route.shortName}</div>

                    {vehiclePosition.delay > 0 ?
                        <span className={"delay-text delay-positive"}>+{delayToTimeString(vehiclePosition.delay)}</span>
                        :
                        <span className={"delay-text delay-negative"}>{vehiclePosition.delay == 0 ? "" : "-"}{delayToTimeString(vehiclePosition.delay)}</span>
                    }
                </div>
            </Popup>
        </Marker>
    );
}

export default VehiclePositionComponent;
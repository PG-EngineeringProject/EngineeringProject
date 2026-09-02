import type {Stop} from "../../../models/Stop.ts";
import {CircleMarker} from "react-leaflet";
import {useMemo, useRef} from "react";
import type {Route} from "../../../models/Route.ts";
import StopPopup from "./StopPopup/StopPopup.tsx";

export interface StopComponentProps {
    markerPlace: Stop;
    markerFill: string;
    markerBorder: string;
}

function StopComponent({markerPlace, markerFill, markerBorder}: StopComponentProps) {
    const stop: Stop = markerPlace;
    const markerRef = useRef<L.CircleMarker>(null);

    stop.routes.sort((a: Route, b: Route) => {
        const aNight = a.shortName.startsWith("N");
        const bNight = b.shortName.startsWith("N");

        if (aNight !== bNight) return aNight ? 1 : -1;

        const aNum = Number(aNight ? a.shortName.slice(1) : a.shortName);
        const bNum = Number(bNight ? b.shortName.slice(1) : b.shortName);

        return aNum - bNum;
    });

    const eventHandlers = useMemo(
        () => ({
            mouseover() {
                if (markerRef) markerRef.current?.openPopup();
            }
        }),
        []
    );

    return (
        <CircleMarker
            ref={markerRef}
            eventHandlers={eventHandlers}
            center={[stop.lat, stop.lon]}
            radius={6}
            pathOptions={{
                color: markerBorder,
                fillColor: markerFill,
                fillOpacity: 1,
                weight: 3
            }}>
            <StopPopup stop={stop}/>
        </CircleMarker>
    );
}

export default StopComponent;
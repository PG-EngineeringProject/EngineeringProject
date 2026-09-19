import type {Stop} from "../../../models/Stop.ts";
import {CircleMarker} from "react-leaflet";
import {useEffect, useMemo, useRef} from "react";
import type {Route} from "../../../models/Route.ts";
import StopPopup from "./StopPopup.tsx";
import {useSelectedMarkerPlaceContext} from "../../../contexts/SelectedMarkerPlaceContext.ts";
import L from "leaflet";

export interface StopComponentProps {
    markerPlace: Stop;
}

function StopComponent({markerPlace}: StopComponentProps) {
    const [selectedMarker, ] = useSelectedMarkerPlaceContext();
    const markerRef = useRef<L.CircleMarker>(null);

    const sortedRoutes = useMemo(() => {
        return [...markerPlace.routes].sort((a: Route, b: Route) => {
            const aNight = a.shortName.startsWith("N");
            const bNight = b.shortName.startsWith("N");

            if (aNight !== bNight) return aNight ? 1 : -1;

            const aNum = Number(aNight ? a.shortName.slice(1) : a.shortName);
            const bNum = Number(bNight ? b.shortName.slice(1) : b.shortName);

            return aNum - bNum;
        });
    }, [markerPlace.routes]);

    const stop: Stop = useMemo(() => ({
        ...markerPlace,
        routes: sortedRoutes
    }), [markerPlace, sortedRoutes]);

    const handleOpenPopup = () => {
        if (markerRef.current) {
            markerRef.current.openPopup();
        }
    };

    useEffect(() => {
        if (selectedMarker && selectedMarker.id === markerPlace.id) {
            console.log("Opening popup...");
            const timer = setTimeout(() => {
                handleOpenPopup();
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [selectedMarker, markerPlace.id]);

    const eventHandlers = useMemo(
        () => ({
            mouseover() {
                handleOpenPopup();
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
                color: "black",
                fillColor: "white",
                fillOpacity: 1,
                weight: 3
            }}>
            <StopPopup stop={stop}/>
        </CircleMarker>
    );
}

export default StopComponent;
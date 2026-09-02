import type {BikeStation} from "../../../models/BikeStation.ts";
import {useMemo, useRef} from "react";
import {CircleMarker} from "react-leaflet";
import BikeStationPopup from "./BikeStationPopup/BikeStationPopup.tsx";

export interface BikeStationComponentProps {
    markerPlace: BikeStation;
    markerFill: string;
    markerBorder: string;
}

function BikeStationComponent({markerPlace,markerFill, markerBorder}: BikeStationComponentProps) {
    const bikeStation = markerPlace;
    const markerRef = useRef<L.CircleMarker>(null);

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
            center={[bikeStation.lat, bikeStation.lon]}
            radius={6}
            pathOptions={{
                color: markerBorder,
                fillColor: markerFill,
                fillOpacity: 1,
                weight: 3
            }}>
            <BikeStationPopup bikeStation={bikeStation}/>
        </CircleMarker>
    );
}

export default BikeStationComponent;
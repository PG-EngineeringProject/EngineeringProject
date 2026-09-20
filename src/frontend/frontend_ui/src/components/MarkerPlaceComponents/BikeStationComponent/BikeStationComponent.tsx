import "../MarkerPlaceComponent.css";
import type {BikeStation} from "../../../models/BikeStation.ts";
import {useEffect, useMemo, useRef} from "react";
import {Marker} from "react-leaflet";
import BikeStationPopup from "./BikeStationPopup.tsx";
import {renderToStaticMarkup} from "react-dom/server";
import {Bike} from "lucide-react";
import L from "leaflet";
import {useSelectedMarkerPlaceContext} from "../../../contexts/SelectedMarkerPlaceContext.ts";

export interface BikeStationComponentProps {
    markerPlace: BikeStation;
}

function BikeStationComponent({markerPlace}: BikeStationComponentProps) {
    const [selectedMarker,] = useSelectedMarkerPlaceContext();
    const bikeStation = markerPlace;

    const markerRef = useRef<L.Marker>(null);

    const getCustomIcon = (size: number) => {

        const iconMarkup = renderToStaticMarkup(
            <div>
                <Bike className="bike-marker" size={size}/>
            </div>
        );

        return L.divIcon({
            html: iconMarkup,
            className: 'custom-leaflet-icon',
            iconSize: [size, size],
            iconAnchor: [size / 2, size],
            popupAnchor: [0, -size]
        });
    }

    const handleMarkerFocus = () => {
        if (markerRef.current) {
            console.log("Setting focus icon");
            markerRef.current.setIcon(getCustomIcon(60));
        }
    }

    useEffect(() => {
        if (selectedMarker && selectedMarker.id === markerPlace.id) {
            handleMarkerFocus();
        }
    }, [selectedMarker, markerPlace.id]);

    const eventHandlers = useMemo(
        () => ({
            mouseover() {
                if (markerRef.current){
                    markerRef.current.openPopup();
                }
            }
        }),
        []
    );

    return (
        <Marker
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(36)}
            position={[bikeStation.lat, bikeStation.lon]}>
            <BikeStationPopup bikeStation={bikeStation}/>
        </Marker>
    );
}

export default BikeStationComponent;
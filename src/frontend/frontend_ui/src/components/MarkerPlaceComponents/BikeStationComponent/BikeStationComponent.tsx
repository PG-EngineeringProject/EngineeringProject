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

    const getCustomIcon = (size: number, focus: boolean = false) => {

        const iconMarkup = renderToStaticMarkup(
            <div style={{display: 'flex', flexDirection: 'row', alignItems: 'center'}}>
                <Bike className="bike-marker" size={size}/>
            </div>
        );
        const iconSize: [number, number] = [size, size];
        const iconAnchor: [number, number] = [size / 2, size];
        const popupAnchor: [number, number] = [0, -size];

        const className = focus
            ?
            'marker-focus-icon bike-marker-focus'
            :
            'custom-leaflet-icon';

        return L.divIcon({
            html: iconMarkup,
            className: className,
            iconSize: iconSize,
            iconAnchor: iconAnchor,
            popupAnchor: popupAnchor
        });
    }

    const handleMarkerFocus = () => {
        if (markerRef.current) {
            console.log("Setting focus icon");
            markerRef.current.setIcon(getCustomIcon(60, true));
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
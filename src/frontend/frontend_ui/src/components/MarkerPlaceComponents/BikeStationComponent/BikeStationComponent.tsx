import "../MarkerPlaceComponent.css";
import type {BikeStation} from "../../../models/BikeStation.ts";
import {memo, useEffect, useMemo, useRef, useSyncExternalStore} from "react";
import {Marker} from "react-leaflet";
import BikeStationPopup from "./BikeStationPopup.tsx";
import {renderToStaticMarkup} from "react-dom/server";
import {Bike} from "lucide-react";
import L from "leaflet";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";

const ICON_CONFIG = {
    NORMAL_SIZE: 36,
    FOCUS_SIZE: 64,
} as const;

export interface BikeStationComponentProps {
    markerPlace: BikeStation;
}

export const BikeStationComponent = memo(function BikeStationComponent({markerPlace}: BikeStationComponentProps) {
    const isSelected = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        () => selectedMarkerStore.getSnapshot() != null && selectedMarkerStore.getSnapshot()?.id === markerPlace.id
    );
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
            // console.log("Setting focus icon");
            markerRef.current.setIcon(getCustomIcon(ICON_CONFIG.FOCUS_SIZE, true));
        }
    }

    useEffect(() => {
        if (isSelected) {
            handleMarkerFocus();
        }
    }, [isSelected]);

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
            },
            click: () => {
                selectedMarkerStore.setSelectedMarker(markerPlace);
            }
        }),
        []
    );

    return (
        <Marker
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(ICON_CONFIG.NORMAL_SIZE)}
            position={[bikeStation.lat, bikeStation.lon]}>
            <BikeStationPopup bikeStation={bikeStation}/>
        </Marker>
    );
});

export default BikeStationComponent;
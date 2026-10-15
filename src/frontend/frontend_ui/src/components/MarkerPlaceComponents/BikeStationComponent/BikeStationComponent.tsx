import "../MarkerPlaceComponent.css";
import type {BikeStation} from "../../../models/BikeStation.ts";
import {memo, useMemo, useRef, useSyncExternalStore} from "react";
import {Marker} from "react-leaflet";
import BikeStationPopup from "./BikeStationPopup.tsx";
import {renderToStaticMarkup} from "react-dom/server";
import {Bike} from "lucide-react";
import L from "leaflet";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {ICON_CONFIG} from "../../../utils/IconConfig.ts";

export interface BikeStationComponentProps {
    markerPlace: BikeStation;
    forceVisibility?: boolean;
}

export const BikeStationComponent = memo(function BikeStationComponent({
                                                                           markerPlace,
                                                                           forceVisibility = false
                                                                       }: BikeStationComponentProps) {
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
                console.log(`Clicked marker: ${markerPlace.id}`)
                if (!isSelected) {
                    selectedMarkerStore.setSelectedMarker(markerPlace);
                }
            }
        }),
        []
    );

    if (isSelected && !forceVisibility) {
        return null;
    }

    if (isSelected && forceVisibility) {
        return <Marker
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(ICON_CONFIG.BIG_SIZE)}
            position={[bikeStation.lat, bikeStation.lon]}>
            <BikeStationPopup bikeStation={bikeStation}/>
        </Marker>
    }

    return (
        <Marker
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(ICON_CONFIG.SMALL_SIZE)}
            position={[bikeStation.lat, bikeStation.lon]}>
            <BikeStationPopup bikeStation={bikeStation}/>
        </Marker>
    );
});

export default BikeStationComponent;
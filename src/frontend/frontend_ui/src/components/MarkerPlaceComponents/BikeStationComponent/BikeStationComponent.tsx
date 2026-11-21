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
import {tripLinesStore} from "../../../stores/TripLinesStore.ts";
import {activeTripStore} from "../../../stores/ActiveTripStore.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";
import {tripStopsStore} from "../../../stores/TripStopsStore.ts";
import {activeTripSearchInputBarStore} from "../../../stores/ActiveTripSearchInputBarStore.ts";
import {MarkerAction} from "../../../utils/MarkerAction.ts";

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

    const isSearchedTripSource = useSyncExternalStore(
        searchedTripStore.subscribe,
        () => searchedTripStore.getSnapshot() && searchedTripStore.getSnapshot()[0] != null && searchedTripStore.getSnapshot()[0]?.id === markerPlace.id
    );

    const isSearchedTripDestination = useSyncExternalStore(
        searchedTripStore.subscribe,
        () => searchedTripStore.getSnapshot() && searchedTripStore.getSnapshot()[1] != null && searchedTripStore.getSnapshot()[1]?.id === markerPlace.id
    );

    const bikeStation: BikeStation = useMemo(() => ({
        ...markerPlace,
    }), [markerPlace]);

    const markerRef = useRef<L.Marker>(null);

    function getMarkerClassName(focus: boolean) {
        if (!focus) {
            return 'custom-leaflet-icon';
        }

        const classes = ['marker-focus-icon'];

        if (isSearchedTripSource) {
            classes.push('source-marker-focus');
        } else if (isSearchedTripDestination) {
            classes.push('destination-marker-focus');
        } else {
            classes.push('bike-marker-focus');
        }

        return classes.join(' ');
    }

    const getCustomIcon = (size: number, focus: boolean = false) => {
        let markupClass = '';

        if (isSearchedTripSource || isSearchedTripDestination) {
            if (isSearchedTripSource) {
                markupClass = 'source-marker';
            } else {
                markupClass = 'destination-marker';
            }
        }

        const iconMarkup = renderToStaticMarkup(
            <div style={{display: 'flex', flexDirection: 'row', alignItems: 'center'}}>
                <Bike className={`${markupClass} bike-marker`} size={size}/>
            </div>
        );
        const iconSize: [number, number] = [size, size];
        const iconAnchor: [number, number] = [size / 2, size];
        const popupAnchor: [number, number] = [0, -size];

        const className = getMarkerClassName(focus);
        //console.log(className);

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
                tripLinesStore.clearTrips();
                activeTripStore.clearActiveTrip();
                // searchedTripStore.clearTrip();
                tripStopsStore.clearStops();
                if (!isSelected) {
                    selectedMarkerStore.setSelectedMarker(markerPlace);
                }
            }
        }),
        []
    );

    if ((isSelected || isSearchedTripSource || isSearchedTripDestination) && !forceVisibility) {
        return null;
    }

    if (forceVisibility) {
        return <Marker
            key={bikeStation.id}
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(ICON_CONFIG.BIG_SIZE, true)}
            position={[bikeStation.lat, bikeStation.lon]}>
            <BikeStationPopup bikeStation={bikeStation}/>
        </Marker>
    }

    return (
        <Marker
            key={bikeStation.id}
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(ICON_CONFIG.SMALL_SIZE)}
            position={[bikeStation.lat, bikeStation.lon]}>
            <BikeStationPopup bikeStation={bikeStation}/>
        </Marker>
    );
});

export default BikeStationComponent;
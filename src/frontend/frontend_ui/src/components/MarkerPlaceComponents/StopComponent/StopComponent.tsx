import "../MarkerPlaceComponent.css";
import {isBusStop, isTramStop, type Stop} from "../../../models/Stop.ts";
import {Marker} from "react-leaflet";
import {memo, useMemo, useRef, useSyncExternalStore} from "react";
import type {Route} from "../../../models/Route.ts";
import StopPopup from "./StopPopup.tsx";
import L from "leaflet";
import {renderToStaticMarkup} from "react-dom/server";
import {BusFront, TramFront} from "lucide-react";
import BusTramIcon from "../../BusTramMarkerIcon/BusTramIcon.tsx";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {ICON_CONFIG} from "../../../utils/IconConfig.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";
import {tripLinesStore} from "../../../stores/TripLinesStore.ts";
import {tripStopsStore} from "../../../stores/TripStopsStore.ts";
import {activeTripStore} from "../../../stores/ActiveTripStore.ts";
import {MarkerAction} from "../../../utils/MarkerAction.ts";
import {activeTripSearchInputBarStore} from "../../../stores/ActiveTripSearchInputBarStore.ts";

export interface StopComponentProps {
    markerPlace: Stop;
    forceVisibility?: boolean;
}

export const StopComponent = memo(function StopComponent({
                                                             markerPlace,
                                                             forceVisibility = false
                                                         }: StopComponentProps) {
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

    const inTripStops = useSyncExternalStore(
        tripStopsStore.subscribe,
        () => tripStopsStore.getSnapshot() && tripStopsStore.getSnapshot().find((stop) => markerPlace.id == stop.gtfsId) != undefined
    )

    const markerRef = useRef<L.Marker>(null);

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

    function getMarkerClassName(focus: boolean, busStop: boolean, tramStop: boolean) {
        if (!focus) {
            return 'custom-leaflet-icon';
        }

        const classes = ['marker-focus-icon'];

        if (isSearchedTripSource) {
            classes.push('source-marker-focus');
        } else if (isSearchedTripDestination) {
            classes.push('destination-marker-focus');
        } else if (busStop && !tramStop) {
            classes.push('bus-marker-focus');
        } else if (tramStop && !busStop) {
            classes.push('tram-marker-focus');
        } else {
            classes.push('bus-tram-marker-focus');
        }

        return classes.join(' ');
    }

    const getCustomIcon = (marker: Stop, size: number, focus: boolean = false) => {

        const busStop = isBusStop(marker);
        const tramStop = isTramStop(marker);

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
                {busStop && !tramStop && <BusFront className={`${markupClass} bus-marker`} size={size}/>}
                {tramStop && !busStop && <TramFront className={`${markupClass} tram-marker`} size={size}/>}
                {busStop && tramStop && <BusTramIcon size={size}/>}
            </div>
        );

        const iconSize: [number, number] = [size, size];
        const iconAnchor: [number, number] = [size / 2, size];
        const popupAnchor: [number, number] = [0, -size];

        const className = getMarkerClassName(
            focus,
            busStop,
            tramStop);

        return L.divIcon({
            html: iconMarkup,
            className: className,
            iconSize: iconSize,
            iconAnchor: iconAnchor,
            popupAnchor: popupAnchor
        });
    }

    const stop: Stop = useMemo(() => ({
        ...markerPlace,
        routes: sortedRoutes
    }), [markerPlace, sortedRoutes]);

    const eventHandlers = useMemo(
        () => ({
            mouseover: () => {
                if (markerRef.current) {
                    markerRef.current.openPopup();
                }
            },
            mouseout: () => {
                if (markerRef.current) {
                    markerRef.current.closePopup();
                }
            },
            click: () => {
                tripLinesStore.clearTrips();
                activeTripStore.clearActiveTrip();
                tripStopsStore.clearStops();
                if (activeTripSearchInputBarStore.getSnapshot() == MarkerAction.NONE) {
                    searchedTripStore.clearTrip();
                }
                if (!isSelected) {
                    selectedMarkerStore.setSelectedMarker(markerPlace);
                }
            }
        }),
        []
    );

    //console.log(`Rendering marker ID=${markerPlace.id}`);

    if ((isSelected && !forceVisibility) || (isSearchedTripSource && !forceVisibility) || (isSearchedTripDestination && !forceVisibility)) {
        return null;
    }

    if ((isSelected && forceVisibility) || isSearchedTripSource || isSearchedTripDestination) {
        return <Marker
            key={stop.id}
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(stop, ICON_CONFIG.BIG_SIZE, true)}
            position={[stop.lat, stop.lon]}>
            <StopPopup stop={stop}/>
        </Marker>
    }

    if (inTripStops) {
        return <Marker
            key={stop.id}
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(stop, ICON_CONFIG.MIDDLE_SIZE, true)}
            position={[stop.lat, stop.lon]}>
            <StopPopup stop={stop}/>
        </Marker>
    }

    return (
        <Marker
            key={stop.id}
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(stop, ICON_CONFIG.SMALL_SIZE)}
            position={[stop.lat, stop.lon]}>
            <StopPopup stop={stop}/>
        </Marker>
    );

});

export default StopComponent;
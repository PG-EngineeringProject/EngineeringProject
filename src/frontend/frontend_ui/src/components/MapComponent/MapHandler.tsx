import {useMap} from "react-leaflet";
import L from 'leaflet';
import {useEffect, useSyncExternalStore} from "react";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
//@ts-expect-error skip
import polyline from '@mapbox/polyline';

function MapHandler() {
    const selectedMarker = useSyncExternalStore(selectedMarkerStore.subscribe, selectedMarkerStore.getSnapshot);
    const tripLines = useSyncExternalStore(tripLinesStore.subscribe, tripLinesStore.getSnapshot);
    const activeTrip = useSyncExternalStore(activeTripStore.subscribe, activeTripStore.getSnapshot);
    const map = useMap();

    useEffect(() => {
        if (selectedMarker && selectedMarker.lat && selectedMarker.lon) {
            const newMapCenter: [number, number] = [selectedMarker.lat, selectedMarker.lon];
            const targetZoom = map.getMaxZoom();
            map.setView(newMapCenter, targetZoom, {animate: true, duration: 1});
        }
    }, [map, selectedMarker]);

    useEffect(() => {
        if (activeTrip == null) return;

        const tripLineArray = tripLines.get(activeTrip);
        if (!tripLineArray || tripLineArray.length === 0) return;

        const bounds = L.latLngBounds([]);

        tripLineArray.forEach((tripLine) => {
            const points = polyline.decode(tripLine.geometryLineEncoded) as [number, number][];
            points.forEach((pt) => bounds.extend(pt));
        });

        if (bounds.isValid()) {
            map.fitBounds(bounds, {
                padding: [30, 30],
                maxZoom: map.getMaxZoom(),
                animate: true,
                duration: 1
            });
        }
        //eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTrip]);

    return null;
}

export default MapHandler;
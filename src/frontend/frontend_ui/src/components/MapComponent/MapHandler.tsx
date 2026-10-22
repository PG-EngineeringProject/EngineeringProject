import {useMap} from "react-leaflet";
import {useEffect, useSyncExternalStore} from "react";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
import polyline from '@mapbox/polyline';

function MapHandler() {
    const selectedMarker = useSyncExternalStore(selectedMarkerStore.subscribe, selectedMarkerStore.getSnapshot);
    const tripLines = useSyncExternalStore(tripLinesStore.subscribe, tripLinesStore.getSnapshot);
    const activeTrip = useSyncExternalStore(activeTripStore.subscribe, activeTripStore.getSnapshot);
    const map = useMap();

    useEffect(() => {
        if (selectedMarker && selectedMarker.lat && selectedMarker.lon) {
            console.log("Centering map view");
            const newMapCenter: [number, number] = [selectedMarker.lat, selectedMarker.lon];
            const targetZoom = map.getMaxZoom();
            map.setView(newMapCenter, targetZoom, {animate: true, duration: 1});
        }
    }, [map, selectedMarker]);

    useEffect(() => {
        if (activeTrip != null) {
            const tripLineArray = tripLines.get(activeTrip);

            let latMin = Number.MAX_VALUE;
            let latMax = Number.MIN_VALUE;
            let lonMin = Number.MAX_VALUE;
            let lonMax = Number.MIN_VALUE;

            if (tripLineArray) {
                tripLineArray.forEach((tripLine) => {
                    const tripPolylineArray = polyline.decode(tripLine.geometryLineEncoded) as [number, number][];
                    tripPolylineArray.forEach((point) => {
                        if (point[0] < latMin) {
                            latMin = point[0];
                        }
                        if (point[0] > latMax) {
                            latMax = point[0];
                        }
                        if (point[1] < lonMin) {
                            lonMin = point[1];
                        }
                        if (point[1] > lonMax) {
                            lonMax = point[1];
                        }
                    });
                });
            }

            const centerLat = (latMin + latMax) / 2;
            const centerLon = (lonMin + lonMax) / 2;

            const deltaLon = lonMax - lonMin;
            const deltaLat = latMax - latMin;
            const maxDelta = Math.max(deltaLat, deltaLon);
            const calculatedZoom = Math.ceil(Math.log2(360 / maxDelta));

            const newMapCenter: [number, number] = [centerLat, centerLon];
            const targetZoom = Math.min(Math.max(calculatedZoom, map.getMinZoom()), map.getMaxZoom());
            map.setView(newMapCenter, targetZoom, {animate: true, duration: 1});
        }
    }, [map, activeTrip, tripLines]);

    return null;
}

export default MapHandler;
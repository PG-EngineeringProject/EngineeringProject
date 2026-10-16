import {useMap} from "react-leaflet";
import {useEffect, useSyncExternalStore} from "react";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";

function MapHandler() {
    const selectedMarker = useSyncExternalStore(selectedMarkerStore.subscribe, selectedMarkerStore.getSnapshot);
    const map = useMap();

    useEffect(() => {
        if (selectedMarker && selectedMarker.lat && selectedMarker.lon) {
            console.log("Centering map view");
            const newMapCenter: [number, number] = [selectedMarker.lat, selectedMarker.lon];
            const targetZoom = map.getMaxZoom();
            map.setView(newMapCenter, targetZoom, {animate: true, duration: 1});
        }
    }, [map, selectedMarker]);

    return null;
}

export default MapHandler;
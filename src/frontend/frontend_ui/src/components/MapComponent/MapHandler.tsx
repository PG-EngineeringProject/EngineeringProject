import {useMap} from "react-leaflet";
import {useSelectedMarkerPlaceContext} from "../../contexts/SelectedMarkerPlaceContext.ts";
import {useEffect} from "react";

function MapHandler() {
    const [selectedMarker,] = useSelectedMarkerPlaceContext();
    const map = useMap();

    useEffect(() => {
        if (selectedMarker && selectedMarker.lat && selectedMarker.lon) {
            const newMapCenter: [number, number] = [selectedMarker.lat, selectedMarker.lon];
            const targetZoom = map.getMaxZoom();

            map.setView(newMapCenter, targetZoom, {animate: true, duration: 1});
        }
    }, [map, selectedMarker]);

    return null;
}

export default MapHandler;
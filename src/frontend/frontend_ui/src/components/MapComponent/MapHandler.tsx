import {useMap} from "react-leaflet";

export interface MapHandlerProps {
    mapCenter: [number, number] | null;
}

function MapHandler({mapCenter}: MapHandlerProps) {
    const map = useMap();

    if (mapCenter) {
        map.setView([mapCenter[0], mapCenter[1]]);
        map.setZoom(map.getMaxZoom());
    }

    return null;
}

export default MapHandler;
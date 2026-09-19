import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import "leaflet/dist/leaflet.css";
import {MapContainer, TileLayer} from "react-leaflet";

import MarkersClusterGroupComponent from "./MarkersClusterGroupComponent/MarkersClusterGroupComponent.tsx";
import MapHandler from "./MapHandler.tsx";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";

const MAP_CONFIG = {
    DEFAULT_CENTER: [54.37181, 18.61661] as [number, number],
    DEFAULT_ZOOM: 14,
    MIN_ZOOM: 12,
    MAX_ZOOM: 18,
    MAX_CLUSTER_RADIUS: 80,
} as const;

export interface MapComponentProps {
    markers: MarkerPlace[];
}

function MapComponent({markers}: MapComponentProps) {
    console.log("MAP RENDER");

    return (
        <>
            <div style={{float: "right", width: "100%"}}>
                <MapContainer
                    className="markercluster-map"
                    center={MAP_CONFIG.DEFAULT_CENTER}
                    zoom={MAP_CONFIG.DEFAULT_ZOOM}
                    maxZoom={MAP_CONFIG.MAX_ZOOM}
                    minZoom={MAP_CONFIG.MIN_ZOOM}
                    scrollWheelZoom={true}
                    style={{height: "100vh", width: "100%"}}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapHandler/>

                    <MarkersClusterGroupComponent
                        markers={markers}
                    />
                </MapContainer>
            </div>
        </>
    );
}

export default MapComponent;

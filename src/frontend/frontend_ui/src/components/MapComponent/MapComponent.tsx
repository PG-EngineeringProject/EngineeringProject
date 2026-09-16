import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import "leaflet/dist/leaflet.css";
import {MapContainer, TileLayer} from "react-leaflet";
import type {Stop} from "../../models/Stop.ts";

import MarkersClusterGroupComponent from "./MarkersClusterGroupComponent/MarkersClusterGroupComponent.tsx";
import type {BikeStation} from "../../models/BikeStation.ts";
import StopComponent from "../MarkerPlaceComponents/StopComponent/StopComponent.tsx";
import BikeStationComponent from "../MarkerPlaceComponents/BikeStationComponent/BikeStationComponent.tsx";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";
import MapHandler from "./MapHandler.tsx";

const MAP_CONFIG = {
    DEFAULT_CENTER: [54.37181, 18.61661] as [number, number],
    DEFAULT_ZOOM: 14,
    MIN_ZOOM: 12,
    MAX_ZOOM: 18,
    MAX_CLUSTER_RADIUS: 80,
} as const;

export interface MapComponentProps {
    stops: Stop[];
    bikeStations: BikeStation[];
    centerMarker: MarkerPlace | null;
}

function MapComponent({stops, bikeStations, centerMarker}: MapComponentProps) {
    const mapCenter: [number, number] | null = centerMarker
            ?
            [centerMarker.lat, centerMarker.lon] as [number, number]
            :
            null;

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
                    <MapHandler mapCenter={mapCenter}/>

                    <MarkersClusterGroupComponent
                        markers={stops}
                        component={StopComponent}
                        markerFill={'white'} markerBorder={'black'}/>

                    <MarkersClusterGroupComponent
                        markers={bikeStations}
                        component={BikeStationComponent}
                        markerFill={'black'} markerBorder={'white'}/>
                </MapContainer>
            </div>
        </>
    );
}

export default MapComponent;

import "./MapComponent.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import "leaflet/dist/leaflet.css";
import {MapContainer, TileLayer} from "react-leaflet";

import MarkersClusterGroupComponent from "./MarkersClusterGroupComponent/MarkersClusterGroupComponent.tsx";
import MapHandler from "./MapHandler.tsx";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";
import TripLineComponent from "../TripLineComponent/TripLineComponent.tsx";
import SelectedMarkersComponent from "./SelectedMarkersComponent/SelectedMarkersComponent.tsx";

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
//@ts-expect-error env
//eslint-disable-next-line @typescript-eslint/no-unused-vars
const MAPBOX_MAP_URL = "https://api.mapbox.com/styles/v1/x0j3m/cmub37k5t004o01sj8w78853x/tiles/256/{z}/{x}/{y}@2x";
//@ts-expect-error env
//eslint-disable-next-line @typescript-eslint/no-unused-vars
const MAPBOX_API_KEY = import.meta.env.VITE_MAPBOX_API_KEY;

function MapComponent({markers}: MapComponentProps) {
    return (
        <div style={{width: "100%", height: "100vh"}}>
            <MapContainer
                className="markercluster-map"
                doubleClickZoom={false}
                center={MAP_CONFIG.DEFAULT_CENTER}
                zoom={MAP_CONFIG.DEFAULT_ZOOM}
                maxZoom={MAP_CONFIG.MAX_ZOOM}
                minZoom={MAP_CONFIG.MIN_ZOOM}
                scrollWheelZoom={true}
                style={{height: "100%", width: "100%"}}>

                {/* MAPBOX MAP LAYER */}
                {/*<TileLayer*/}
                {/*    attribution='© <a href="https://www.mapbox.com/about/maps">Mapbox</a> ©*/}
                {/*    <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>*/}
                {/*    <strong*/}
                {/*      ><a href="https://apps.mapbox.com/feedback/" target="_blank"*/}
                {/*        >Improve this map</a*/}
                {/*      ></strong*/}
                {/*    >'*/}
                {/*    url={MAPBOX_MAP_URL + "?access_token=" + MAPBOX_API_KEY}*/}
                {/*/>*/}

                {/* OSM MAP LAYER */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapHandler/>

                <TripLineComponent/>

                <SelectedMarkersComponent/>

                <MarkersClusterGroupComponent
                    markers={markers}
                />
            </MapContainer>
        </div>
    );
}

export default MapComponent;
import {useMap} from "react-leaflet";
import {useMemo} from 'react';
import L from "leaflet";
import "leaflet.markercluster";
import type {MarkerCluster} from "leaflet";
import MarkerClusterGroup from "react-leaflet-markercluster";
import type {MarkerPlace} from "../../../models/MarkerPlace.ts";

interface MarkersComponentProps<T extends MarkerPlace> {
    markers: T[];
    component: React.ComponentType<{ markerPlace: T, markerFill: string, markerBorder: string }>;
    markerFill: string;
    markerBorder: string;
}

function MarkersClusterGroupComponent<T extends MarkerPlace>({
                                                                 markers,
                                                                 component: Component,
                                                                 markerFill,
                                                                 markerBorder
                                                             }: MarkersComponentProps<T>) {
    const map = useMap();
    const markersList = useMemo(() => {
        return markers.map((marker) => {
            return <Component markerPlace={marker} markerBorder={markerBorder} markerFill={markerFill}/>
        })
    },[markers, markerBorder, markerFill]);
    const createClusterCustomIcon = (cluster: MarkerCluster) => {
        const count = cluster.getChildCount();
        return L.divIcon({
            html: `<div style="
      background: ${markerFill};
      color: ${markerBorder};
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13px;
      border: 2px solid ${markerBorder};
    ">${count}</div>`,
            className: "custom-cluster-icon",
            iconSize: L.point(32, 32, true)
        });
    };

    return (
        <>
            <MarkerClusterGroup
                iconCreateFunction={createClusterCustomIcon}
                maxClusterRadius={300}
                disableClusteringAtZoom={map.getMaxZoom()}
                showCoverageOnHover={false}
                chunkedLoading={true}
            >
            {markersList}
            </MarkerClusterGroup></>
    );
}

export default MarkersClusterGroupComponent
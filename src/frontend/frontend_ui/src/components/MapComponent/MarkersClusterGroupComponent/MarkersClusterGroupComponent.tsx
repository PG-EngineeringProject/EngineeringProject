import {useMap} from "react-leaflet";
import L from "leaflet";
import "leaflet.markercluster";
import type {MarkerCluster} from "leaflet";
import MarkerClusterGroup from "react-leaflet-markercluster";
import type {MarkerPlace} from "../../../models/MarkerPlace.ts";
import {isStop, type Stop} from "../../../models/Stop.ts";
import StopComponent from "../../MarkerPlaceComponents/StopComponent/StopComponent.tsx";
import {type BikeStation, isBikeStation} from "../../../models/BikeStation.ts";
import BikeStationComponent from "../../MarkerPlaceComponents/BikeStationComponent/BikeStationComponent.tsx";
import {useMemo} from "react";

interface MarkersComponentProps {
    markers: MarkerPlace[];
}

function MarkersClusterGroupComponent({markers}: MarkersComponentProps) {
    const map = useMap();

    const markersList = useMemo(() => {
        return markers.map((marker: MarkerPlace) =>
            isStop(marker) ? (
                <StopComponent markerPlace={marker as Stop}/>
            ) : isBikeStation(marker) ? (
                <BikeStationComponent markerPlace={marker as BikeStation}/>
            ) : null
        )
    }, [markers]);

    const createClusterCustomIcon = (cluster: MarkerCluster) => {
        const count = cluster.getChildCount();

        return L.divIcon({
            html: `<div style="
      background: white;
      color: black;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13px;
      border: 2px solid black;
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
                spiderfyOnMaxZoom={false}
                chunkedLoading={true}
            >
                {markersList}
            </MarkerClusterGroup></>
    );
}

export default MarkersClusterGroupComponent
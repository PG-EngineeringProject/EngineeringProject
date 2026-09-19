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

interface MarkersComponentProps {
    markers: MarkerPlace[];
}

function MarkersClusterGroupComponent({markers}: MarkersComponentProps) {
    const map = useMap();

    const createClusterCustomIcon = (cluster: MarkerCluster) => {
        const count = cluster.getChildCount();

        return L.divIcon({
            html: `<div style="
      background: #888888;
      color: #ffffff;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13px;
      border: 2px solid #000000;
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
                {markers.map((marker) =>
                    isStop(marker) ? (
                        <StopComponent markerPlace={marker as Stop} />
                    ) : isBikeStation(marker) ? (
                        <BikeStationComponent markerPlace={marker as BikeStation} />
                    ) : null
                )}
            </MarkerClusterGroup></>
    );
}

export default MarkersClusterGroupComponent
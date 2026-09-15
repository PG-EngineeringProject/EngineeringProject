import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer } from "react-leaflet";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { Stop } from "../../models/Stop.ts";

import MarkersClusterGroupComponent from "./MarkersClusterGroupComponent/MarkersClusterGroupComponent.tsx";
import type { BikeStation } from "../../models/BikeStation.ts";
import StopComponent from "../MarkerPlaceComponents/StopComponent/StopComponent.tsx";
import BikeStationComponent from "../MarkerPlaceComponents/BikeStationComponent/BikeStationComponent.tsx";

async function fetchStops() {
  const res = await fetch("http://localhost:8080/api/stops");
  if (!res.ok) throw new Error("Error fetching stops");
  console.log("STOPS: ", res.json);
  return res.json();
}

async function fetchBikeStations() {
  const res = await fetch("http://localhost:8080/api/bikes/stations");
  if (!res.ok) throw new Error("Error fetching bike stations");
  console.log("BIKE STATIONS: ", res.json);
  return res.json();
}

const MAP_CONFIG = {
  DEFAULT_CENTER: [54.37181, 18.61661] as [number, number],
  DEFAULT_ZOOM: 14,
  MIN_ZOOM: 12,
  MAX_ZOOM: 18,
  MAX_CLUSTER_RADIUS: 80,
} as const;

function MapComponent() {
  const [stops, setStops] = useState<[]>([]);
  const [bikeStations, setBikeStations] = useState<[]>([]);
  const {
    data: stopsData,
    isLoading: stopsIsLoading,
    isError: stopsIsError,
    error: stopsError,
  } = useQuery({
    queryKey: ["stops"],
    queryFn: fetchStops,
  });

  const {
    data: bikeStationsData,
    isLoading: bikeStationsIsLoading,
    isError: bikeStationsIsError,
    error: bikeStationsError,
  } = useQuery({
    queryKey: ["bike_stations"],
    queryFn: fetchBikeStations,
  });

  useEffect(() => {
    if (stopsData && bikeStationsData) {
      setStops(stopsData);
      setBikeStations(bikeStationsData);
    }
  }, [stops, bikeStations]);

  if (stopsIsLoading || bikeStationsIsLoading) return <p>Loading...</p>;
  if (stopsIsError) return <p>Error fetching stops {stopsError.message}</p>;
  if (bikeStationsIsError)
    return <p>Error fetching bike stations {bikeStationsError.message}</p>;

  return (
    <>
      <div style={{ float: "right", width: "100%" }}>
        <MapContainer
          className="markercluster-map"
          center={MAP_CONFIG.DEFAULT_CENTER}
          zoom={MAP_CONFIG.DEFAULT_ZOOM}
          maxZoom={MAP_CONFIG.MAX_ZOOM}
          minZoom={MAP_CONFIG.MIN_ZOOM}
          scrollWheelZoom={true}
          style={{ height: "100vh", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MarkersClusterGroupComponent
            markers={stops.map((stop: Stop) => stop)}
            component={StopComponent}
            markerFill={"white"}
            markerBorder={"black"}
          />
          <MarkersClusterGroupComponent
            markers={bikeStations.map(
              (bikeStation: BikeStation) => bikeStation,
            )}
            component={BikeStationComponent}
            markerFill={"black"}
            markerBorder={"white"}
          />
        </MapContainer>
      </div>
    </>
  );
}

export default MapComponent;

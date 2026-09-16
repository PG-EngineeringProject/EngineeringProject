import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";
import {useQuery} from "@tanstack/react-query";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {useState, useEffect, useMemo} from "react";
import "./HomeComponent.css";
import {useParams} from "react-router-dom";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";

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

function HomeComponent() {
    const {markerId} = useParams();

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

    const [isMobile, setIsMobile] = useState(window.innerWidth <= 480);
    const [panelActive, setPanelActive] = useState(true);
    const stops: Stop[] = stopsData ?? [];
    const bikeStations: BikeStation[] = bikeStationsData ?? [];

    const centerMarker: MarkerPlace | null = useMemo(() => {
        if (!markerId) return null;
        return (
            (stops.find(stop => stop.id === markerId) as MarkerPlace) ??
            (bikeStations.find(station => station.id === markerId) as MarkerPlace) ??
            null
        );
    }, [markerId]);

    useEffect(() => {
        const handleResize = () => {
            const windowState = window.innerWidth <= 480;
            setIsMobile(windowState);
            console.log(windowState ? "Mobile view" : "Desktop view");
        }

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    if (stopsIsLoading || bikeStationsIsLoading) return <p>Loading...</p>;
    if (stopsIsError) return <p>Error fetching stops {stopsError.message}</p>;
    if (bikeStationsIsError)
        return <p>Error fetching bike stations {bikeStationsError.message}</p>;

    function showPanel(visible: boolean) {
        setPanelActive(visible);
        console.log("Panel closed");
    }

    function mapStops(stops: Stop[]) {
        return stops.map((stop: Stop) => {
            stop.id = stop.gtfsId;
            return stop;
        })
    }

    function mapBikeStations(bikeStations: BikeStation[]) {
        return bikeStations.map((bikeStation: BikeStation) => {
            bikeStation.id = bikeStation.stationId;
            return bikeStation;
        })
    }

    return (
        <div className="home-page">
            {isMobile ? (
                <>
                    {!panelActive ? (
                        <div className="home-page-mobile">
                            <div onClick={() => showPanel(true)} className="panel-activation">
                                Show Panel
                            </div>
                            <div className="home-page-mobile-item">
                                <MapComponent
                                    stops={mapStops(stops)}
                                    bikeStations={mapBikeStations(bikeStations)}
                                    centerMarker={centerMarker}
                                />
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div className="home-page-item">
                                <UserPanelComponent
                                    isMobile={isMobile}
                                    showPanel={showPanel}
                                    stops={mapStops(stops)}
                                    bikeStations={mapBikeStations(bikeStations)}
                                />
                            </div>
                            <div className="home-page-mobile-item">
                                <MapComponent
                                    stops={mapStops(stops)}
                                    bikeStations={mapBikeStations(bikeStations)}
                                    centerMarker={centerMarker}
                                />
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <>
                    <div className="home-page-item">
                        <UserPanelComponent
                            isMobile={isMobile}
                            showPanel={showPanel}
                            stops={mapStops(stops)}
                            bikeStations={mapBikeStations(bikeStations)}
                        />
                    </div>
                    <div className="home-page-item">
                        <MapComponent
                            stops={mapStops(stops)}
                            bikeStations={mapBikeStations(bikeStations)}
                            centerMarker={centerMarker}
                        />
                    </div>
                </>
            )}
        </div>
    );
}

export default HomeComponent;

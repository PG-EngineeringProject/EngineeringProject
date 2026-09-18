import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";
import {useQuery} from "@tanstack/react-query";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {useState, useEffect} from "react";
import "./HomeComponent.css";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";
import {SelectedMarkerPlaceContext} from "../../contexts/SelectedMarkerPlaceContext.ts";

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
  const [selectedMarker, setSelectedMarker] = useState<MarkerPlace | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [panelActive, setPanelActive] = useState(false);
  const [stops, setStops] = useState([]);
  const [bikeStations, setBikeStations] = useState([]);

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
        const handleResize = () => {
            const windowState = window.innerWidth <= 480;
            setIsMobile(windowState);
            console.log(windowState ? "Mobile view" : "Desktop view");
        }
        if (stopsData && bikeStationsData) {
          console.log("DATA FETCHED");
          setStops(stopsData.map((stop : Stop) => stop));
          setBikeStations(bikeStationsData.map((bikeStation : BikeStation) => bikeStation));
        }
        
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [isMobile, stopsData, bikeStationsData]);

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

    function mapStops(stops: Stop[]) {
        return stops.map((stop: Stop) => {
            stop.id = stop.gtfsId;
            return stop;
        })
    }

    return (
        <SelectedMarkerPlaceContext.Provider value={{selectedMarker, setSelectedMarker}}>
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
                            />
                        </div>
                    </>
                )}
            </div>
        </SelectedMarkerPlaceContext.Provider>
    );
}

export default HomeComponent;

import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";
import {useQuery} from "@tanstack/react-query";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {useState, useEffect} from "react";
import "./HomeComponent.css";
import {fetchBikeStations, fetchStops} from "../../utils/Fetch.ts";
import loadingGif from "/images/loading.gif"

function HomeComponent() {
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
        refetchInterval: 60_000
    });

    useEffect(() => {
        const handleResize = () => {
            const windowState = window.innerWidth <= 480;
            setIsMobile(windowState);
            // console.log(windowState ? "Mobile view" : "Desktop view");
        }
        if (stopsData && bikeStationsData) {
            setStops(stopsData.map((stop: Stop) => stop));
            setBikeStations(bikeStationsData.map((bikeStation: BikeStation) => bikeStation));
        }

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [isMobile, stopsData, bikeStationsData]);


    if (stopsIsError) return <p>Error fetching stops {stopsError.message}</p>;
    if (bikeStationsIsError)
        return <p>Error fetching bike stations {bikeStationsError.message}</p>;

    function showPanel(visible: boolean) {
        setPanelActive(visible);
        // console.log("Panel closed");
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

    if (stopsIsLoading || bikeStationsIsLoading) {
        return (
            <div className="loading">
                <img src={loadingGif} alt="Ładowanie..." height="150"/>
            </div>
        );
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
                                <MapComponent markers={[...mapStops(stops), ...mapBikeStations(bikeStations)]}/>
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
                                <MapComponent markers={[...mapStops(stops), ...mapBikeStations(bikeStations)]}/>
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
                        <MapComponent markers={[...mapStops(stops), ...mapBikeStations(bikeStations)]}/>
                        <MapComponent markers={[]}/>
                    </div>
                </>
            )}
        </div>
    );
}

export default HomeComponent;

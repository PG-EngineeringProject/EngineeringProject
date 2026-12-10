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
    const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 480);
    const [panelActive, setPanelActive] = useState(false);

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
            setIsMobile(window.innerWidth <= 480);
        }

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const stops = stopsData ?? [];
    const bikeStations = bikeStationsData ?? [];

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
                <div className="home-page-mobile">
                    <button
                        type="button"
                        onClick={() => showPanel(true)}
                        className={`panel-activation ${panelActive ? "panel-activation-hidden" : ""}`}
                    >
                        Pokaż Panel
                    </button>
                    <div className={`home-page-item home-page-mobile-panel ${panelActive ? "" : "home-page-mobile-panel-hidden"}`}>
                        <UserPanelComponent
                            isMobile={isMobile}
                            showPanel={showPanel}
                            stops={mapStops(stops)}
                            bikeStations={mapBikeStations(bikeStations)}
                        />
                    </div>
                    {!panelActive && (
                        <div className="home-page-mobile-item">
                            <MapComponent markers={[...mapStops(stops), ...mapBikeStations(bikeStations)]}/>
                        </div>
                    )}
                </div>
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

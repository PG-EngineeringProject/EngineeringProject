import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";
import {useQuery} from "@tanstack/react-query";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";

async function fetchStops() {
    const res = await fetch('http://localhost:8080/api/stops');
    if (!res.ok) throw new Error('Error fetching stops');
    console.log("STOPS: ", res.json);
    return res.json();
}

async function fetchBikeStations() {
    const res = await fetch('http://localhost:8080/api/bikes/stations');
    if (!res.ok) throw new Error('Error fetching bike stations');
    console.log("BIKE STATIONS: ", res.json);
    return res.json();
}

function HomeComponent() {
    const [isMobile, setIsMobile] = useState(false);
  const [panelActive, setPanelActive] = useState(true);
  useEffect(() => {
    if (window.innerWidth <= 480) {
      setIsMobile(true);
      console.log("Mobile mode");
    } else {
      console.log("Desktop mode");
    }
  }, []);

    const {data: stopsData, isLoading: stopsIsLoading, isError: stopsIsError, error: stopsError} = useQuery({
        queryKey: ["stops"],
        queryFn: fetchStops
    });

    const {
        data: bikeStationsData, isLoading: bikeStationsIsLoading, isError: bikeStationsIsError, error: bikeStationsError
    } = useQuery({
        queryKey: ["bike_stations"],
        queryFn: fetchBikeStations
    });

    if (stopsIsLoading || bikeStationsIsLoading) return <p>Loading...</p>;
    if (stopsIsError) return <p>Error fetching stops {stopsError.message}</p>;
    if (bikeStationsIsError) return <p>Error fetching bike stations {bikeStationsError.message}</p>;

      return (
    <div className="home-page">
      {isMobile ? (
        <>
          {!panelActive ? (
            <div className="home-page-mobile">
              <div
                onClick={() => setPanelActive(true)}
                className="panel-activation"
              >
                Show Panel
              </div>
              <div className="home-page-mobile-item">
                <MapComponent 
                  stops={stopsData.map((stop: Stop) => stop)}
                bikeStations={bikeStationsData.map((bikeStation: BikeStation) => bikeStation)}/>
              </div>
            </div>
          ) : (
            <div>
              <div className="home-page-item">
                <UserPanelComponent
                  panelActive={panelActive}
                  setPanelActive={setPanelActive}
                  stops={stopsData.map((stop: Stop) => stop)}
                bikeStations={bikeStationsData.map((bikeStation: BikeStation) => bikeStation)}
                />
              </div>
              <div className="home-page-mobile-item">
                <MapComponent 
                  stops={stopsData.map((stop: Stop) => stop)}
                bikeStations={bikeStationsData.map((bikeStation: BikeStation) => bikeStation)}/>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="home-page-item">
            <UserPanelComponent
              panelActive={panelActive}
              setPanelActive={setPanelActive}
              stops={stopsData.map((stop: Stop) => stop)}
                bikeStations={bikeStationsData.map((bikeStation: BikeStation) => bikeStation)}
            />
          </div>
          <div className="home-page-item">
            <MapComponent 
              stops={stopsData.map((stop: Stop) => stop)}
                bikeStations={bikeStationsData.map((bikeStation: BikeStation) => bikeStation)}/>
          </div>
        </>
      )}
    </div>
  );
}

export default HomeComponent;

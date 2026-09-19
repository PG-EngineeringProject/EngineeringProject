import "./RoutesListPanelComponent.css";
import {useQuery} from "@tanstack/react-query";
import type {Departure} from "../../models/Departure.ts";
import {useState, useEffect, useContext} from 'react';
import type {CurrentStop} from "../../models/CurrentStop.ts";

import axios from 'axios';
import {ViewContext} from "../UserPanelComponent/UserPanelComponent.tsx";
import {Views} from "../../utils/Views.ts";

async function fetchDepartures(currStop: CurrentStop | null) {
    if (currStop === null) throw new Error("currStop is null");
    const response = await axios.get<Departure[]>(`http://localhost:8080/api/stops/${currStop.id}/upcoming-departures`, {
        params: {
            numberOfDepartures: 10
        }
    });
    if (response.status !== 200) throw new Error(`Fetching departures for ${currStop.id} failed`);
    console.log("FETCH");
    return response.data;
}

function RoutesListPanelComponent({switchView, currStop}: { switchView: Function, currStop: CurrentStop | null }) {
    const [departures, setDepartures] = useState<Departure[]>([]);
    const view = useContext(ViewContext);

    const {
        data: departuresData,
        isLoading: departuresIsLoading,
        isError: departuresIsError,
        error: departuresError,
    } = useQuery({
        queryKey: ["departures"],
        queryFn: () => fetchDepartures(currStop),
        refetchInterval: 5000
    });

    useEffect(() => {
        if (departuresData) {
            setDepartures(departuresData);
            console.log("DEPARTURES SET");
        } else {
            console.log("Departures not present yet...");
        }
    }, [departuresData, currStop]);

    if (departuresIsLoading || currStop === null) return <p>Loading...</p>;
    if (departuresIsError) return <p>{"Error message: " + departuresError.message}</p>;

    return (
        <div
            style={view === Views.MARKERS ? {display: "none"} : {}}
            className="user-panel-routes-container">
            <div className="routes-container-item">
                <button onClick={() => switchView("markers", null)} className="return-button">
                    ⭠
                </button>
                <p
                    style={currStop.name.length >= 26 ? {paddingTop: "8px"} : {paddingTop: "20px"}}
                    className="stop-name">{currStop.name}</p>
                <button className="schedule-button">Rozkład</button>
            </div>
            <div className="routes-container-item">
                <div className="routes-list">
                    {departures
                        .sort((a: Departure, b: Departure) => a.arrivesIn - b.arrivesIn)
                        .map((departure: Departure) => {
                            return (
                                <div key={departure.shortTripId} className="routes-list-item">
                                    <div className="route-info number">{departure.route}</div>
                                    <div className="route-info">{departure.headSign}</div>
                                    <div className="route-info">{departure.arrivesIn > 60 ?
                                        (`${(departure.arrivesIn / 60).toFixed()} h ${departure.arrivesIn % 60} min`) :
                                        (departure.arrivesIn === 0 ? `<1min` : `${departure.arrivesIn} min`)}</div>
                                </div>
                            );
                        })}
                </div>
            </div>
        </div>
    );
}

export default RoutesListPanelComponent;

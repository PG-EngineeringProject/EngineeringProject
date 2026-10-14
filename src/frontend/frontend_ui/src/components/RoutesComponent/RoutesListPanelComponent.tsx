import "./RoutesListPanelComponent.css";
import {useQuery} from "@tanstack/react-query";
import type {Departure} from "../../models/Departure.ts";
import {useState, useEffect, useSyncExternalStore} from 'react';

import axios from 'axios';
import {Views} from "../../utils/Views.ts";
import {useViewContext} from "../../contexts/ViewContext.ts";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import type {Trip} from "../../models/Trip.ts";
import {tripStore} from "../../stores/TripStore.ts";

async function fetchDepartures(selectedMarkerId: string | undefined | null): Promise<Departure[]> {
    console.log(`Fetching departures http://localhost:8080/api/stops/${selectedMarkerId}/upcoming-departures`);
    if (!selectedMarkerId) throw new Error("currStop is null");
    const response = await axios.get<Departure[]>(`http://localhost:8080/api/stops/${selectedMarkerId}/upcoming-departures`, {
        params: {
            numberOfDepartures: 10
        }
    });
    console.log(`Fetching departures for ${selectedMarkerId}`);
    if (response.status === 204) return [];
    if (response.status !== 200) throw new Error(`Fetching departures for ${selectedMarkerId} failed`);
    // console.log("FETCH")
    return response.data;
}

async function fetchTrip(tripId: string | undefined): Promise<Trip[]> {
    console.log(`Fetching trip http://localhost:8080/api/trips/${tripId}`);
    if (!tripId) throw new Error("tripId is null");
    const res = await fetch(`http://localhost:8080/api/trips/${tripId}`);
    if (!res.ok) throw new Error("Error fetching trip");
    return res.json();
}

function RoutesListPanelComponent() {
    const [view, setView] = useViewContext();
    const selectedMarker = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        selectedMarkerStore.getSnapshot
    );
    const [tripId, setTripId] = useState<string | null>(null);
    const [departures, setDepartures] = useState<Departure[]>([]);
    const [active, setActive] = useState<boolean>(false);

    const {
        data: departuresData,
        isLoading: departuresIsLoading,
        isError: departuresIsError,
        error: departuresError,
    } = useQuery({
        queryKey: ["departures", selectedMarker?.id],
        queryFn: () => fetchDepartures(selectedMarker?.id),
        refetchInterval: 20000, //TODO RECONSIDER TIME INTERVAL,
        enabled: active
    });
    console.log('Selected marker id: ' + selectedMarker?.id);
    const {
        data: tripData,
    } = useQuery({
        queryKey: ["trip", tripId],
        queryFn: () => fetchTrip(tripId!),
        enabled: tripId != null
    });

    useEffect(() => {
        if (tripId && tripData && !Array.isArray(tripData)) {
            tripStore.clearTrips();
            console.log(tripData);
            const trip = tripData;
            console.log(`Setting trip to ${trip}`);
            tripStore.setTrip(tripId, trip);
        }
    }, [tripData]);

    useEffect(() => {
        if (departuresData && selectedMarker) {
            setDepartures(() => [...departuresData]);
            setActive(false);
        } else {
            setActive(true);
            console.log("Departures not present yet...");
        }
    }, [departuresData, selectedMarker]);

    if (departuresIsLoading || selectedMarker?.id === null) return <p>Loading...</p>;
    if (departuresIsError) return <p>{"Error message: " + departuresError.message}</p>;

    return (
        <div
            style={view === Views.MARKERS ? {display: "none"} : {}}
            className="user-panel-routes-container">
            <div className="routes-container-item">
                <button onClick={() => {
                    setView(Views.MARKERS);
                    selectedMarkerStore.setSelectedMarker(null);
                    tripStore.clearTrips();
                }
                } className="return-button">
                    ⭠
                </button>
                <div className="stop-name">
                    <p>{selectedMarker?.name}</p>
                </div>
                <button className="schedule-button">Rozkład</button>
            </div>
            <div className="routes-container-item">
                {departures.length === 0 ?
                    <div style={{color: "white", textAlign: "center", margin: "16px"}}>Brak planowanych odjazdów</div> :
                    <div className="routes-list">
                        {departures
                            .sort((a: Departure, b: Departure) => a.arrivesIn - b.arrivesIn)
                            .map((departure: Departure) => {
                                return (
                                    <div
                                        onClick={() => {
                                            console.log(`Trip id is now: ${departure.shortTripId}`)
                                            setTripId(departure.shortTripId)
                                        }}
                                        key={departure.shortTripId}
                                        className={`${tripId == departure.shortTripId ? "routes-list-item-selected" : ""} routes-list-item`}>
                                        <div
                                            className={`route-info ${departure.route.startsWith("N") ? `number_Night_${departure.mode}` :
                                                departure.route.startsWith("T") ? `number_SubTram_${departure.mode}` :
                                                    departure.route.startsWith("6") ? `number_Season_${departure.mode}` :
                                                        `number_${departure.mode}`}`}>
                                            {departure.route}
                                        </div>
                                        <div className="route-info">{departure.headSign}</div>
                                        <div className="route-info">{departure.arrivesIn}</div>
                                    </div>
                                )
                            })}
                    </div>
                }
            </div>
        </div>
    )
}

export default RoutesListPanelComponent;

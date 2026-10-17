import "./RoutesListPanelComponent.css";
import {useQuery} from "@tanstack/react-query";
import type {Departure} from "../../models/Departure.ts";
import {useState, useEffect, useSyncExternalStore} from 'react';
import {Views} from "../../utils/Views.ts";
import {useViewContext} from "../../contexts/ViewContext.ts";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import {fetchDepartures, fetchTrip} from "../../utils/Fetch.ts";
import {tripToTripLine} from "../../models/line/TripLine.ts";
import type {Trip} from "../../models/Trip.ts";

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
        refetchInterval: 20000,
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
            tripLinesStore.clearTrips();
            console.log(tripData);
            const trip = tripData as Trip;
            console.log(`Setting trip to ${trip.gtfsId}`);
            tripLinesStore.setSingleTrip(tripToTripLine(trip));
        }
    }, [tripData, tripId]);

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
                    tripLinesStore.clearTrips();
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
                                                departure.route.startsWith("T") || (departure.route.startsWith("9") && departure.route.length > 1) ? `number_SubTram_${departure.mode}` :
                                                    departure.route.startsWith("6") && departure.route.length > 1 ? `number_Season_${departure.mode}` :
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

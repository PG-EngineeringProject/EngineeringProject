import "./RoutesListPanelComponent.css";
import {useQuery} from "@tanstack/react-query";
import type {Departure} from "../../models/Departure.ts";
import {useState, useEffect, useSyncExternalStore} from 'react';
import {Views} from "../../utils/Views.ts";
import {useViewContext} from "../../contexts/ViewContext.ts";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import {fetchDepartures, fetchSchedule, fetchTrip} from "../../utils/Fetch.ts";
import {tripToTripLine} from "../../models/line/TripLine.ts";
import type {Trip} from "../../models/Trip.ts";


function formatDateParam(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}${month}${day}`;
}

function formatDateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function routeNumberClass(shortName: string, mode: string): string {
    if (shortName.startsWith("N")) return `number_Night_${mode}`;
    if (shortName.startsWith("T") || (shortName.startsWith("9") && shortName.length > 1)) {
        return `number_SubTram_${mode}`;
    }
    if (shortName.startsWith("6") && shortName.length > 1) return `number_Season_${mode}`;
    return `number_${mode}`;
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
    const [scheduleVisible, setScheduleVisible] = useState<boolean>(false);
    const [expandedRouteId, setExpandedRouteId] = useState<string | null>(null);
    const [selectedScheduleDate, setSelectedScheduleDate] = useState(() => formatDateKey(new Date()));
    const scheduleDays = Array.from({length: 7}, (_, index) => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + index);
        return date;
    });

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
    //console.log('Selected marker id: ' + selectedMarker?.id);
    const {
        data: tripData,
    } = useQuery({
        queryKey: ["trip", tripId],
        queryFn: () => fetchTrip(tripId!),
        enabled: tripId != null
    });
    const {
        data: scheduleData,
        isLoading: scheduleIsLoading,
        isError: scheduleIsError,
        error: scheduleError,
    } = useQuery({
        queryKey: ["schedule", selectedMarker?.id, selectedScheduleDate],
        queryFn: () => fetchSchedule(
            selectedMarker?.id,
            formatDateParam(new Date(`${selectedScheduleDate}T00:00:00`))
        ),
        enabled: scheduleVisible && selectedMarker?.id != null
    });

    useEffect(() => {
        if (tripId && tripData) {
            tripLinesStore.clearTrips();
            //console.log(tripData);
            const trip = tripData as Trip;
            tripLinesStore.setSingleTrip(tripToTripLine(trip));
        }
    }, [tripData, tripId]);

    useEffect(() => {
        if (departuresData && selectedMarker) {
            setDepartures(() => [...departuresData]);
            setActive(false);
        } else {
            setActive(true);
            //console.log("Departures not present yet...");
        }
    }, [departuresData, selectedMarker]);

    if (departuresIsLoading || selectedMarker?.id === null) return <p>Loading...</p>;
    if (departuresIsError) return <p>{"Error message: " + departuresError.message}</p>;

    return (
        <div
            style={view === Views.MARKERS ? {display: "none"} : {}}
            className="user-panel-routes-container">
            <div className="routes-header-item">
                <button onClick={() => {
                    setView(Views.MARKERS);
                    selectedMarkerStore.setSelectedMarker(null);
                    tripLinesStore.clearTrips();
                }} className="return-button">
                    ⭠
                </button>
                <div className="stop-name">
                    <p>{selectedMarker?.name}</p>
                </div>
                <button
                    aria-expanded={scheduleVisible}
                    className="schedule-button"
                    onClick={() => {
                        setScheduleVisible((visible) => !visible);
                        setExpandedRouteId(null);
                    }}>
                    {scheduleVisible ? "Odjazdy" : "Rozkład"}
                </button>
            </div>
            {scheduleVisible ? (
                <div className="routes-container-item schedule-container">
                    <div className="schedule-days" aria-label="Wybierz dzień rozkładu">
                        {scheduleDays.map((date, index) => {
                            const dateKey = formatDateKey(date);
                            return (
                                <button
                                    aria-pressed={selectedScheduleDate === dateKey}
                                    className={`schedule-day-button${selectedScheduleDate === dateKey ? " schedule-day-button-selected" : ""}`}
                                    key={dateKey}
                                    onClick={() => {
                                        setSelectedScheduleDate(dateKey);
                                        setExpandedRouteId(null);
                                    }}>
                                    <span>{index === 0 ? "Dziś" : date.toLocaleDateString("pl-PL", {weekday: "short"})}</span>
                                    <span>{date.toLocaleDateString("pl-PL", {day: "2-digit", month: "2-digit"})}</span>
                                </button>
                            );
                        })}
                    </div>
                    {scheduleIsLoading ? <p>Ładowanie rozkładu...</p> :
                        scheduleIsError ? <p>{"Błąd pobierania rozkładu: " + scheduleError.message}</p> :
                        scheduleData?.routeSchedules.length === 0 ? <p>Brak rozkładu dla wybranego dnia</p> :
                        scheduleData?.routeSchedules.map((routeSchedule) => {
                            const routeScheduleKey = JSON.stringify([
                                routeSchedule.routeGtfsId,
                                routeSchedule.routeHeadsign,
                            ]);
                            const isExpanded = expandedRouteId === routeScheduleKey;
                            const scheduleId = `schedule-${encodeURIComponent(routeScheduleKey)}`;

                            return (
                                <div className="schedule-route" key={routeScheduleKey}>
                                    <button
                                        aria-controls={scheduleId}
                                        aria-expanded={isExpanded}
                                        className="schedule-route-toggle"
                                        onClick={() => setExpandedRouteId(isExpanded ? null : routeScheduleKey)}>
                                        <span className={`route-info ${routeNumberClass(routeSchedule.routeShortName, routeSchedule.routeMode)}`}>
                                            {routeSchedule.routeShortName}
                                        </span>
                                        <span>⇢ {routeSchedule.routeHeadsign}</span>
                                    </button>
                                    {isExpanded && (
                                        <div className="schedule-timetable" id={scheduleId}>
                                            <table className="schedule-table">
                                                <tbody>
                                                    {Array.from({length: 24}, (_, hour) => {
                                                        const minutes = routeSchedule.scheduleDepartures
                                                            .filter(({departureTime}) => Number(departureTime.split(":")[0]) === hour)
                                                            .map(({departureTime}) => departureTime.split(":")[1]);

                                                            return minutes.length > 0 ? (
                                                                <tr key={hour}>
                                                                    <th scope="row">{String(hour).padStart(2, "0")}</th>
                                                                    {minutes.map((minute, index) => (
                                                                        <td key={`${minute}-${index}`}>{minute}</td>
                                                                    ))}
                                                                </tr>
                                                            ) : null;
                                                        })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                </div>
            ) : (
            <div className="routes-container-item departures-container">
                {departures.length === 0 ?
                    <div style={{color: "white", textAlign: "center", margin: "16px"}}>Brak planowanych odjazdów</div> :
                    <div className="routes-list">
                        {departures
                            .sort((a: Departure, b: Departure) => a.arrivesIn - b.arrivesIn)
                            .map((departure: Departure) => {
                                return (
                                    <div
                                        onClick={() => {
                                            //console.log(`Trip id is now: ${departure.shortTripId}`)
                                            setTripId(departure.shortTripId)
                                        }}
                                        key={departure.shortTripId}
                                        className={`${tripId == departure.shortTripId ? "routes-list-item-selected" : ""} routes-list-item`}>
                                        <div className={`route-info ${routeNumberClass(departure.route, departure.mode)}`}>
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
            )}
        </div>
    )
}

export default RoutesListPanelComponent;

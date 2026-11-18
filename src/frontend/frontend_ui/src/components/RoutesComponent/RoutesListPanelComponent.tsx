import "./RoutesListPanelComponent.css";
import {useQuery} from "@tanstack/react-query";
import type {Departure} from "../../models/Departure.ts";
import {useState, useEffect, useSyncExternalStore} from 'react';
import {Views} from "../../utils/Views.ts";
import {useViewContext} from "../../contexts/ViewContext.ts";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import {fetchBikeStationDetails, fetchDepartures, fetchSchedule, fetchTrip} from "../../utils/Fetch.ts";
import {tripToTripLine} from "../../models/line/TripLine.ts";
import type {Trip} from "../../models/Trip.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
import {searchedTripStore} from "../../stores/SearchedTripStore.ts";
import {isStop} from "../../models/Stop.ts";
import {type BikeStation, isBikeStation} from "../../models/BikeStation.ts";
import {formatAddress} from "../../utils/AddressFormatter.ts";
import {Bike} from "lucide-react";
import {ElectricBikeIcon} from "../ElectricBikeIcon/ElectricBikeIcon.tsx";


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
        enabled: active && isStop(selectedMarker)
    });

    const {
        data: bikeStationData,
        isLoading: bikeStationIsLoading,
        isError: bikeStationIsError,
        error: bikeStationError,
    } = useQuery({
        queryKey: ["bikeStationDetails", selectedMarker],
        queryFn: () => fetchBikeStationDetails(selectedMarker?.id),
        refetchInterval: 20000,
        enabled: active && isBikeStation(selectedMarker)
    });
    console.log('Selected marker id: ' + selectedMarker?.id);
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
            activeTripStore.setActiveTrip("");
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

    if (departuresIsLoading || selectedMarker?.id === null) return <p>Ładowanie...</p>;
    if (departuresIsError) return <p>{"Error message: " + departuresError.message}</p>;

    searchedTripStore.clearTrip();

    if (!departuresData && !bikeStationData) {
        return null;
    }

    return (
        <div
            style={view === Views.MARKERS ? {display: "none"} : {}}
            className="user-panel-routes-container">
            <div className="routes-header-item">
                <button
                    data-testid='routes-view-return-button'
                    onClick={() => {
                    setView(Views.MARKERS);
                    selectedMarkerStore.setSelectedMarker(null);
                    tripLinesStore.clearTrips();
                }} className="return-button">
                    ⭠
                </button>
                <div className="stop-name">
                    <p>{selectedMarker?.name}</p>
                </div>
                {isStop(selectedMarker) ?
                    <button
                        aria-expanded={scheduleVisible}
                        className="schedule-button"
                        onClick={() => {
                            setScheduleVisible((visible) => !visible);
                            setExpandedRouteId(null);
                        }}>
                        Rozkład
                    </button>
                    :
                    <span className="schedule-placeholder"/>
                }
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
                                    const isExpanded = expandedRouteId === routeSchedule.routeGtfsId;
                                    const scheduleId = `schedule-${routeSchedule.routeGtfsId}`;

                                    return (
                                        <div className="schedule-route" key={routeSchedule.routeGtfsId}>
                                            <button
                                                aria-controls={scheduleId}
                                                aria-expanded={isExpanded}
                                                className="schedule-route-toggle"
                                                onClick={() => setExpandedRouteId(isExpanded ? null : routeSchedule.routeGtfsId)}>
                                                {routeSchedule.routeGtfsId}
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
            ) : isStop(selectedMarker) ? (
                <div className="routes-container-item departures-container">
                    {departures.length === 0 ?
                        <div style={{color: "white", textAlign: "center", margin: "16px"}}>Brak planowanych
                            odjazdów</div> :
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
                                                data-testid="route-number"
                                                className={`route-info ${departure.route.startsWith("N") ? `number_Night_${departure.mode}` :
                                                    departure.route.startsWith("T") || (departure.route.startsWith("9") && departure.route.length > 1) ? `number_SubTram_${departure.mode}` :
                                                        departure.route.startsWith("6") && departure.route.length > 1 ? `number_Season_${departure.mode}` :
                                                            `number_${departure.mode}`}`}>
                                                {departure.route}
                                            </div>
                                            <div data-testid="head-sign" className="route-info">{departure.headSign}</div>
                                            <div data-testid="departure-time" className="route-info">{departure.arrivesIn}</div>
                                        </div>
                                    )
                                })}
                        </div>
                    }
                </div>
            ) : (
                <>
                    {!bikeStationData &&
                        <div className="routes-container-item departures-container"/>
                    }

                    {bikeStationData &&
                        <>
                            <div
                                className="bike-station-details header">
                                <div className="bike-station-name">
                                    {bikeStationData.address && (
                                        <>
                                            {formatAddress(bikeStationData.address)
                                                .map(addressLine => <div>{addressLine}</div>
                                                )}
                                        </>
                                    )}
                                </div>
                                <div className={`bike-station-availability-marker ${
                                    (bikeStationData as BikeStation).operative
                                        ? "operative"
                                        : "inoperative"
                                }`}
                                >
                                    <span className="status-dot"></span>
                                    {(bikeStationData as BikeStation).operative
                                        ? "Dostępna"
                                        : "Niedostępna"}
                                </div>
                            </div>
                            {(bikeStationData as BikeStation).operative ?
                                <>
                                    <div className="available-bikes-route-label">
                                        Dostępne rowery
                                    </div>
                                    <div className="routes-container-item departures-container">
                                        <div className="routes-list">
                                            <div className="available-bikes-container">
                                                {(bikeStationData as BikeStation).availableVehicles.byType.map((type) => {
                                                    const isElectric = type.vehicleType.propulsionType === 'ELECTRIC_ASSIST'
                                                    const availableBikesCount = type.count;
                                                    if (isElectric) {
                                                        return (
                                                            <div
                                                                className={`bike-station-details number_BIKE${isElectric ? "_ELECTRIC" : ""}`}>
                                                                <div>
                                                                    <ElectricBikeIcon className="electric-bike-icon"
                                                                                      size={84}/>
                                                                </div>
                                                                <div className="bike-station-details-item">
                                                                    <div className="bike-counter">
                                                                        {availableBikesCount == 0 ?
                                                                            <span
                                                                                className="no-available-bikes">Brak</span>
                                                                            :
                                                                            availableBikesCount}
                                                                    </div>
                                                                    <div className="bike-counter-label">
                                                                        Elektryczne
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    } else {
                                                        return (
                                                            <div
                                                                className={`bike-station-details number_BIKE${isElectric ? "_ELECTRIC" : ""}`}>
                                                                <div className="item">
                                                                    <Bike className="classic-bike-icon" size={84}/>
                                                                </div>
                                                                <div className="bike-station-details-item">
                                                                    <div className="bike-counter">
                                                                        {availableBikesCount == 0 ?
                                                                            <span
                                                                                className="no-available-bikes">Brak</span>
                                                                            :
                                                                            availableBikesCount}
                                                                    </div>
                                                                    <div className="bike-counter-label">
                                                                        Zwykłe
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </>
                                :
                                <div className="departures-container"/>
                            }
                        </>
                    }
                </>
            )}
        </div>
    );
}

export default RoutesListPanelComponent;
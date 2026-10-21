import './ConnectionComponent.css';
import {BusFront, ChevronsRightIcon, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import {useSyncExternalStore} from "react";
import {connectionSearchStore} from "../../stores/ConnectionSearchStore.ts";
import type {PlanEdge} from "../../models/connection/PlanEdge.ts";
import type {Leg} from "../../models/connection/Leg.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import {tripStopsStore} from "../../stores/TripStopsStore.ts";
import type {StopConnection} from "../../models/connection/StopConnection.ts";

export interface ConnectionListItemProps {
    edge: PlanEdge;
    resultIndex: number
}

function extractHour(dateTime: string) {
    console.log(dateTime);
    const date = new Date(dateTime);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return (hours < 10 ? '0' + hours : hours) + ":" + (minutes < 10 ? '0' + minutes : minutes);
}

//In minutes
function getTimeDiff(startTime: string, destinationTime: string) {
    const sH = new Date(startTime).getHours();
    const dH = new Date(destinationTime).getHours();
    const sM = new Date(startTime).getMinutes();
    const dM = new Date(destinationTime).getMinutes();
    if (sH > dH) { //np. 23:05 -> 00:58
        return (60 * ((23 - sH) + dH) + (60 - sM) + dM);
    }
    if (sM > dM) { //np. 10:58 -> 12:01
        return (60 * (dH - sH - 1) + (60 - sM) + dM);
    }
    return 60 * (dH - sH) + (dM - sM); //np. 21:04 -> 22:23
}

function getIcon(mode: string) {
    switch (mode) {
        case 'WALK':
            return <FootprintsIcon color="yellow"/>
        case 'BUS':
            return <BusFront color={"blue"}/>
        case 'TRAM':
            return <TramFront color={"red"}/>
        default:
            return <EllipsisIcon/>
    }
    return <></>;
}


function ConnectionListItemComponent({edge, resultIndex}: ConnectionListItemProps) {
    //ConnectionSearch is not null here
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );

    const activeTrip = useSyncExternalStore(
        activeTripStore.subscribe,
        activeTripStore.getSnapshot
    )
    console.log("List item");
    console.log(JSON.parse(JSON.stringify(edge.node.legs)));
    console.log()

    function getRoute(legs: Leg[]) {
        const routes = legs.map((leg) => {
            const icon = getIcon(leg.mode);
            return <>
                <div className="connection-route connection-route-item">
                    {leg.route !== null ? <strong>{leg.route.shortName}</strong> : <></>}
                    {icon}
                </div>
                <div className="connection-transit connection-route-item">
                    <ChevronsRightIcon/>
                    <p>{getTimeDiff(leg.from.departure!.scheduledTime, leg.to.arrival!.scheduledTime)} min</p>
                </div>
            </>
        });
        if (routes.length > 2) {
            return [routes.slice(0, 3), <EllipsisIcon/>]
        }
        return routes;
    }

    function handleClick() {
        tripStopsStore.clearStops();
        edge.node.legs.forEach((leg) => {
            if (leg.trip && leg.trip.stops) {
                const startStop = leg.trip.stops.findIndex((stop) => stop.gtfsId == leg.from.stop.gtfsId);
                const endStop = leg.trip.stops.findIndex((stop) => stop.gtfsId == leg.to.stop.gtfsId);

                const tripStops = leg.trip.stops.slice(startStop, endStop + 1)

                tripStops.forEach((stop) => tripStopsStore.addStop(stop));
            }
        });
        activeTripStore.setActiveTrip(resultIndex);
    }

    return (
        <div
            onClick={handleClick}
            className={`connection-list-item ${activeTrip === resultIndex ? "connection-list-item-selected" : ""}`}>
            <div className="connection-details-container">
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[0]!.name}</div>
                </div>
                <div className="connection-routes-container">
                    <div
                        style={{backgroundColor: "#459822", border: "2px solid green"}}
                        className="connection-stop-time connection-route connection-route-item">
                        {extractHour(edge.node.start)}
                    </div>
                    {getRoute(edge.node.legs)}
                    <div
                        style={{backgroundColor: "#983a22", border: "2px solid red"}}
                        className="connection-stop-time connection-route-item">
                        {extractHour(edge.node.end)}
                    </div>
                </div>
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[1]!.name}</div>
                </div>
            </div>
            <div className="connection-departure">
                <strong>{getTimeDiff(new Date().toISOString(), edge.node.legs[0].from.departure!.scheduledTime)} min </strong>
            </div>
        </div>
    );
}

export default ConnectionListItemComponent;
import '../ConnectionComponent.css';
import {ChevronsRightIcon, EllipsisIcon} from "lucide-react";
import {type CSSProperties, useEffect, useMemo, useState, useSyncExternalStore} from "react";
import type {PlanEdge} from "../../../models/connection/PlanEdge.ts";
import type {Leg} from "../../../models/connection/Leg.ts";
import ConnectionDetailsComponent from "../ConnectionDetailsComponent/ConnectionDetailsComponent.tsx";
import {
    compareTabs,
    edgeMiddleware,
    extractHour,
    getIcon,
    getTimeDiff,
    includeDelay
} from "../../../utils/ConnectionUtils.tsx";
import {activeTripStore} from "../../../stores/ActiveTripStore.ts";
import {tripStopsStore} from "../../../stores/TripStopsStore.ts";
import {delayStore} from "../../../stores/DelayStore.ts";
import {activeNodeStore} from "../../../stores/ActiveNodeStore.ts";
import {connectionSearchStore} from "../../../stores/ConnectionSearchStore.ts";

export interface ConnectionListItemProps {
    edge: PlanEdge;
}

function ConnectionListItemComponent({edge}: ConnectionListItemProps) {
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );
    const activeTrip = useSyncExternalStore(
        activeTripStore.subscribe,
        activeTripStore.getSnapshot
    )
    const delays = useSyncExternalStore(
        delayStore.subscribe,
        delayStore.getSnapshot
    );

    const [departureHour, setDepartureHour] = useState<string>();
    const [arrivalHour, setArrivalHour] = useState<string>();
    const [bikeStyling, ] = useState<CSSProperties>({border: "2px solid #fab14d"});
    const [detailsStyling, setDetailsStyling] = useState<CSSProperties>({maxWidth:"0",display:"none", transition:"2s"});
    const [listItemStyling, setListItemStyling] = useState<CSSProperties>({});

    // const resultEdge = useMemo(() => {
    //     const [tripStartHour, tripEndHour, edgeResult] = edgeMiddleware(edge, delays);
    //     setDepartureHour(tripStartHour);
    //     setArrivalHour(tripEndHour);
    //     return edgeResult;
    // }, [edge, delays]);
    const resultEdge = edge;

    //If there is no BUS or TRAM leg
    const noBicycle = resultEdge.node.legs.find((leg) => ['TRAM', 'BUS'].includes(leg.mode));
    function getRoute(legs : Leg[]){
        const routes =  legs.map((leg) => {
            const icon = getIcon(leg.mode);
            return <>
                <div className="connection-route connection-route-item">
                    {leg.route!==null ? <strong>{leg.route.shortName}</strong> : <></>}
                    {icon}
                </div>
                <div className="connection-transit connection-route-item">
                    <ChevronsRightIcon />
                    <p>{getTimeDiff(leg.from.departure!.scheduledTime, leg.to.arrival!.scheduledTime)} min</p>
                </div>
            </>
        });
        if(routes.length > 3){
            return [routes.slice(0,3), <EllipsisIcon/>]
        }
        return routes;
    }

    function handleClick() {
        tripStopsStore.clearStops();
        resultEdge.node.legs.forEach((leg) => {
            if (leg.trip && leg.trip.stoptimes && leg.from.stop && leg.to.stop) {
                const startStop = leg.trip.stoptimes.findIndex((stoptime) => stoptime.stop.gtfsId == leg.from.stop.gtfsId);
                const endStop = leg.trip.stoptimes.findIndex((stoptime) => stoptime.stop.gtfsId == leg.to.stop.gtfsId);

                const tripStops = leg.trip.stoptimes.slice(startStop, endStop + 1)

                tripStops.forEach((stoptime) => tripStopsStore.addStop(stoptime.stop));
            }
        });
        activeTripStore.setActiveTrip(edge.index!);
        activeNodeStore.setActiveNode(edge.node);
        changeStyling();
    }
    function changeStyling(){
        setDetailsStyling((prev) => {
            if(prev.maxWidth === "100%"){
                return {maxWidth:"0", display:"none"}
            }else{
                return {maxWidth:"100%", display:"flex"};
            }
        });
        setListItemStyling(prev => {
            if(prev.minHeight==="20em"){
                return {minHeight:"10em",transition:"0.5s"};
            }else{
                return {minHeight:"20em", transition:"0.5s"}
            }
        })
    }
    //Time to bus leave
    function minutesToLeave(){
        if(!noBicycle){
            return <></>
        }
        const departureDelay = resultEdge.node.legs[0].from.delay!;
        //How much time is left for bus to leave (in minutes)
        const departuresIn = getTimeDiff(new Date().toISOString(), resultEdge.node.legs[0].from.departure!.scheduledTime);
        let depColor :string =  "";
        if(departureDelay < 0){
            depColor = "green"
        }else if (departureDelay > 0){
            depColor = "red"
        }
        const delayedDep = includeDelay(departuresIn, departureDelay);
        if(departureDelay === 0){
            return <strong>{delayedDep<60 ? delayedDep + " min" : extractHour(resultEdge.node.legs[0].from.departure!.scheduledTime)}</strong>
        }
        return (
            <>
                <strong style={{color:depColor}}>{delayedDep + " min"}</strong>
            </>
        )
    }

    return (
        <div className={`connection-list-item ${activeTrip === edge.index ? "connection-list-item-selected" : ""}`}
             onClick={handleClick}
             style = {!noBicycle ? bikeStyling : listItemStyling}
        >
            <div className="connection-summary-container">
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[0]!.name}</div>
                </div>
                <div className="connection-routes-container">
                    <div
                        style={{backgroundColor: "#1DB954", border: "2px solid #00FF00"}}
                        className="connection-stop-time connection-route connection-route-item">
                        <strong>{extractHour(departureHour!)}</strong>
                    </div>
                    {getRoute(resultEdge.node.legs)}
                    <div
                        style={{backgroundColor: "#983a22", border: "2px solid red"}}
                        className="connection-stop-time connection-route-item">
                        <strong>{extractHour(arrivalHour!)}</strong>
                    </div>
                    <div className="connection-departure">
                        {minutesToLeave()}
                    </div>
                </div>
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[1]!.name}</div>
                </div>
                <ConnectionDetailsComponent detailsStyling={detailsStyling}/>
            </div>
        </div>
    );
}

export default ConnectionListItemComponent;
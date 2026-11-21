import '../ConnectionComponent.css';
import {ChevronsRightIcon, EllipsisIcon} from "lucide-react";
import {type CSSProperties,useState, useSyncExternalStore} from "react";
import type {PlanEdge} from "../../../models/connection/PlanEdge.ts";
import type {Leg} from "../../../models/connection/Leg.ts";
import ConnectionDetailsComponent from "../ConnectionDetailsComponent/ConnectionDetailsComponent.tsx";
import {
    getIcon,
} from "../../../utils/ConnectionUtils.tsx";
import {activeTripStore} from "../../../stores/ActiveTripStore.ts";
import {tripStopsStore} from "../../../stores/TripStopsStore.ts";
import {activeNodeStore} from "../../../stores/ActiveNodeStore.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";
import {areDayEquals, extractHour, formatDate, getDelay, getTimeDiff} from "../../../utils/TimeUtils.ts";
import {tripLinesStore} from "../../../stores/TripLinesStore.ts";

export interface ConnectionListItemProps {
    edge: PlanEdge;
}

function ConnectionListItemComponent({edge}: ConnectionListItemProps) {
    const searchedTrip = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot
    );
    const activeTrip = useSyncExternalStore(
        activeTripStore.subscribe,
        activeTripStore.getSnapshot
    )

    const [bikeStyling, ] = useState<CSSProperties>({border: "2px solid #fab14d"});
    // const [detailsStyling, setDetailsStyling] = useState<CSSProperties>({maxWidth:"0",display:"none", transition:"2s"});
    // const [listItemStyling, setListItemStyling] = useState<CSSProperties>({});

    //If there is no BUS or TRAM leg
    const isBicycle = edge.node.legs.find((leg) => ['TRAM', 'BUS'].includes(leg.mode));
    const isToday = areDayEquals(new Date().toISOString(), edge.node.start);

    function getRoute(legs : Leg[]){
        const routes =  legs.map((leg) => {
            const icon = getIcon(leg.mode);
            const transition : number = getTimeDiff(leg.from.departure!.estimated.time, leg.to.arrival!.estimated.time);
            return <>
                <div className="connection-route connection-route-item">
                    {leg.route!==null ? <strong>{leg.route.shortName}</strong> : <></>}
                    {icon}
                </div>
                <div className="connection-transit connection-route-item">
                    <ChevronsRightIcon />
                    <p>{transition > 0 ? `${transition} min` : '<1 min'}</p>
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
        //tripLinesStore.clearTrips()
        // tripLinesStore.clearTrip(activeTrip!)
        edge.node.legs.forEach((leg) => {
            if (leg.trip && leg.trip.stoptimes && leg.from.stop && leg.to.stop) {
                const startStop = leg.trip.stoptimes.findIndex((stoptime) => stoptime.stop.gtfsId == leg.from.stop.gtfsId);
                const endStop = leg.trip.stoptimes.findIndex((stoptime) => stoptime.stop.gtfsId == leg.to.stop.gtfsId);

                const tripStops = leg.trip.stoptimes.slice(startStop, endStop + 1)

                tripStops.forEach((stoptime) => tripStopsStore.addStop(stoptime.stop));
            }
        });
        activeTripStore.setActiveTrip(edge.node.id!);
        activeNodeStore.setActiveNode(edge.node);
        // changeStyling();
    }

   let listItemStyling, detailsStyling;
    if (activeTrip === edge.node.id){
        listItemStyling = {minHeight:"20em", transition:"0.1s"};
        detailsStyling = {maxWidth:"100%", display:"flex"};
    }else{
        listItemStyling ={minHeight:"10em",transition:"0.5s"};
        detailsStyling = {maxWidth:"0", display:"none"};
    }

    // function changeStyling(){
    //     setDetailsStyling((prev) => {
    //         if(prev.maxWidth === "100%"){
    //             return {maxWidth:"0", display:"none"}
    //         }else{
    //             return {maxWidth:"100%", display:"flex"};
    //         }
    //     });
    //     setListItemStyling(prev => {
    //         if(prev.minHeight==="20em"){
    //             return {minHeight:"10em",transition:"0.5s"};
    //         }else{
    //             return {minHeight:"20em", transition:"0.5s"}
    //         }
    //     })
    // }
    //Time to bus leave
    function minutesToLeave(){
        if(!isBicycle){
            return <></>
        }
        const depLeg = edge.node.legs[0];
        const departureDelay =  getDelay(depLeg.from.departure!.estimated.delay); //TODO CHANGE
        //How much time is left for bus to leave (in minutes)
        const departuresIn = getTimeDiff(new Date().toISOString(), edge.node.start);
        let depColor :string =  "#a5a5a5";
        if (departureDelay > 0){
            depColor = "red"
        }
        return <strong style={{color:depColor}}>{departuresIn<60 ?
            (departuresIn==0 ? "<1 min" : departuresIn + " min") :
            extractHour(edge.node.legs[0].from.departure!.estimated.time)}
        </strong>

    }

    return (
        <div className={`connection-list-item ${activeTrip === edge.node.id ? "connection-list-item-selected" : ""}`}
             onClick={handleClick}
             style = {!isBicycle ? bikeStyling : listItemStyling}
        >
            <div className="connection-summary-container">
                <div
                    data-testid='connection-start-stop-item'
                    className="connection-stop-item">
                    <div
                        data-testid='connection-start-stop-name'
                        className="connection-stop-name">{searchedTrip[0]!.name}</div>
                    {!isToday && <div>{formatDate(edge.node.start)}</div>}
                </div>
                <div className="connection-routes-container">
                    <div
                        style={{backgroundColor: "#1DB954", border: "2px solid #00FF00"}}
                        className="connection-stop-time connection-route connection-route-item">
                        <strong>{extractHour(edge.node.start!)}</strong>
                    </div>
                    {getRoute(edge.node.legs)}
                    <div
                        style={{backgroundColor: "#983a22", border: "2px solid red"}}
                        className="connection-stop-time connection-route-item">
                        <strong>{extractHour(edge.node.end!)}</strong>
                    </div>
                    <div className="connection-departure">
                        {minutesToLeave()}
                    </div>
                </div>
                <div
                    data-testid='connection-end-stop-item'
                    className="connection-stop-item">
                    <div
                        data-testid='connection-end-stop-name'
                        className="connection-stop-name">{searchedTrip[1]!.name}</div>
                </div>
                <ConnectionDetailsComponent detailsStyling={detailsStyling}/>
            </div>
        </div>
    );
}

export default ConnectionListItemComponent;
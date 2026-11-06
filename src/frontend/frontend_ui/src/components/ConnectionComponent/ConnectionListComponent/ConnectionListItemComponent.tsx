import '../ConnectionComponent.css';
import {BikeIcon, BusFront, ChevronsRightIcon, EllipsisIcon, FootprintsIcon, MoveDown, TramFront} from "lucide-react";
import {type CSSProperties, useMemo, useState, useSyncExternalStore} from "react";
import {activeTripStore} from "../../../stores/ActiveTripStore.ts";
import { delayStore } from "../../../stores/DelayStore.ts";
import type {Leg} from "../../../models/connection/Leg.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";
import {tripStopsStore} from "../../../stores/TripStopsStore.ts";

export interface ConnectionListItemProps {
    edge: PlanEdge;
    resultIndex: number
}

function extractHour(dateTime : string){
    const date = new Date(dateTime);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return (hours < 10 ? '0' + hours : hours) + ":" + (minutes < 10 ? '0' + minutes : minutes);
}

//In minutes
function getTimeDiff(startTime : string, destinationTime : string){
    const sH= new Date(startTime).getHours();
    const dH= new Date(destinationTime).getHours();
    const sM= new Date(startTime).getMinutes();
    const dM=new Date(destinationTime).getMinutes();

    if(sH > dH){ //np. 23:05 -> 00:58
        return (60*((23-sH)+dH) + (60-sM) + dM);
    }
    if(sM > dM){ //np. 10:58 -> 12:01
        return (60*(dH-sH-1) + (60-sM) + dM);
    }
    return 60*(dH-sH) + (dM-sM); //np. 21:04 -> 22:23
}

function getIcon(mode:string){
    switch(mode){
        case 'WALK':
            return <FootprintsIcon color="yellow"/>
        case 'BUS':
            return <BusFront color={"blue"}/>
        case 'TRAM':
            return <TramFront color={"red"}/>
        case 'BICYCLE':
            return <BikeIcon color="#fab14d"/>
        default:
            return <EllipsisIcon/>
    }
}
function compareTabs(tab1 : string[], tab2 : string[]){
    if(tab1.length != tab2.length) return false;
    for(let i = 0; i < tab1.length; i++){
        if(tab1[i] !== tab2[i]) return false;
    }
    return true;
}
function includeDelay(departureTime : number, delay : number){
    //console.log("Departure: " + departureTime + " and Delay: " + delay);
    const fullMinutes = parseInt((delay/60).toFixed());
    const rounding = delay % 60;
    const result =  rounding > 30 ? (departureTime+fullMinutes+1) : (departureTime+fullMinutes);
    //console.log("Departure: " + result);
    return result;
}

function ConnectionListItemComponent({edge, resultIndex}: ConnectionListItemProps) {

    const activeTrip = useSyncExternalStore(
        activeTripStore.subscribe,
        activeTripStore.getSnapshot
    )

    const searchedTrip = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot
    )
    // console.log("List item");
    // console.log(JSON.parse(JSON.stringify(edge.node.legs)));
    const delays = useSyncExternalStore(
        delayStore.subscribe,
        delayStore.getSnapshot
    );
    const [departureTime, setDepartureTime] = useState<string>();
    const [arrivalTime, setArrivalTime] = useState<string>();
    const [bikeStyling, setBikeStyling] = useState<CSSProperties>({border: "2px solid #fab14d"});
    const [detailsStyling, setDetailsStyling] = useState<CSSProperties>({maxWidth:"0",display:"none", transition:"2s"});
    const [listItemStyling, setListItemStyling] = useState<CSSProperties>({});

    const legs : Leg[] = useMemo(() => {
        let cutLegs: Leg[] = [...edge.node.legs];
        setDepartureTime(edge.node.start);
        if(edge.node.legs[0].mode === 'WALK') { //Leg describes transition between the same Stops, with different numbers
            const start = edge.node.legs[0].to.name.split(' ').slice(0, -1); //Remove stops number
            const searchStart = searchedTripStore.getSnapshot()[0]!.name.split(' ').slice(0, -1);
            if(compareTabs(start, searchStart)){
                 cutLegs =[...edge.node.legs].slice(1); //Remove first element

                 const depTime= cutLegs[0].from.departure!.scheduledTime;
                 setDepartureTime(depTime);
            }else {
                cutLegs = [...edge.node.legs];
                setDepartureTime(edge.node.start);
            }
        }else{
            cutLegs = [...edge.node.legs];
            setDepartureTime(edge.node.start);
        }
        if(edge.node.legs[edge.node.legs.length-1].mode === 'WALK'){
            const end = edge.node.legs[edge.node.legs.length-1].from.name.split(' ').slice(0, -1);
            const searchEnd = searchedTripStore.getSnapshot()[1]!.name.split(' ').slice(0, -1);
            if(compareTabs(end, searchEnd)){
                cutLegs = [...cutLegs].slice(0,-1); //remove last element
                const arrTime = cutLegs[cutLegs.length-1].to.arrival!.scheduledTime;
                setArrivalTime(arrTime);
            }else {
                setArrivalTime(edge.node.end);
            }
        }else{
            setArrivalTime(edge.node.end);
        }
        return cutLegs;
    }, [edge]);
    const departureDelay = useMemo(() => {
        if(legs[0].trip === null) return 0;
        const tripDelay = delays.find((d)=> d.tripId === legs[0].trip.gtfsId);
        if(!tripDelay){
            return 0;
        }
        return tripDelay.delay;
    }, [delays, legs])
    const departuresIn = getTimeDiff(new Date().toISOString(), legs[0].from.departure!.scheduledTime);
    //If there is no BUS or TRAM leg
    const noBicycle = edge.node.legs.find((leg) => ['TRAM', 'BUS'].includes(leg.mode));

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
        edge.node.legs.forEach((leg) => {
            if (leg.trip && leg.trip.stoptimes && leg.from.stop && leg.to.stop) {
                const startStop = leg.trip.stoptimes.findIndex((stoptime) => stoptime.stop.gtfsId == leg.from.stop.gtfsId);
                const endStop = leg.trip.stoptimes.findIndex((stoptime) => stoptime.stop.gtfsId == leg.to.stop.gtfsId);

                const tripStops = leg.trip.stoptimes.slice(startStop, endStop + 1)

                tripStops.forEach((stoptime) => tripStopsStore.addStop(stoptime.stop));
            }
        });
        activeTripStore.setActiveTrip(resultIndex);
        changeStyling();
    }

    function handleOnMouseLeave(){
        if(listItemStyling.minHeight === "20em"){
            changeStyling();
        }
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





    function getDepartureTime(){
        if(!noBicycle){
            return <></>
        }
        let depColor :string =  "";

        if(departureDelay < 0){
            //console.log("GREEN")
            depColor = "green"
        }else if (departureDelay > 0){
            //console.log("RED")
            depColor = "red" //delay
        }
        const delayedDep = includeDelay(departuresIn, departureDelay);
        console.log("Planowy: "+ departuresIn)
        console.log("Opóźniony: " +delayedDep)
        if(departureDelay === 0){
            return <strong>{delayedDep + " min"}</strong>
        }
        return (
            <>
                <del><strong>{departuresIn + " min"}</strong></del>
                <strong style={{color:depColor}}>{delayedDep + " min"}</strong>
            </>
        )
    }

    return (
        <div className={`connection-list-item ${activeTrip === resultIndex ? "connection-list-item-selected" : ""}`}
             onClick={handleClick}
             style = {!noBicycle ? bikeStyling : listItemStyling}
             onMouseLeave={handleOnMouseLeave}
        >
            <div className="connection-summary-container">
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{searchedTrip[0]!.name}</div>
                </div>
                <div className="connection-routes-container">
                    <div
                        style={{backgroundColor: "#1DB954", border: "2px solid #00FF00"}}
                        className="connection-stop-time connection-route connection-route-item">
                        <strong>{extractHour(departureTime!)}</strong>
                    </div>
                    {getRoute(legs)}
                    <div
                        style={{backgroundColor: "#983a22", border: "2px solid red"}}
                        className="connection-stop-time connection-route-item">
                        <strong>{extractHour(arrivalTime!)}</strong>
                    </div>
                    <div className="connection-departure">
                        {getDepartureTime()}
                    </div>
                </div>
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{searchedTrip[1]!.name}</div>
                </div>
                <div
                    style={detailsStyling}
                    className="connection-details-container">
                    <div className="connection-details-item">
                        <div className="hours-details">
                            <strong className={"hour start"}>12:45</strong>
                        </div>
                        <div id={"source-ellipse-icon"} className={"ellipse"}></div>
                        <div className="stop-details">
                            <strong>Abrahama 02</strong>
                        </div>
                    </div>
                    <div className="connection-details-item route">
                        <div className="transit-details">
                            <p>3 min</p>
                            <MoveDown/>
                        </div>
                        <div className="route-details">
                            <strong>181</strong>
                            <BusFront color={"blue"}/>
                        </div>
                    </div>
                    <div className="connection-details-item">
                        <div className="hours-details">
                            <div className={"hour transit-end"}>12:48</div>
                            <div className={"hour transit-start"}>13:00</div>
                        </div>
                        <div id={"transit-ellipse-icon"} className={"ellipse transit"}></div>
                        <div className="stop-details">
                            <p>Agrarna 02</p>
                        </div>
                    </div>
                    <div className="connection-details-item route">
                        <div className="transit-details">
                            <p>2 min</p>
                            <MoveDown/>
                        </div>
                        <div className="route-details">
                            <FootprintsIcon color={"yellow"}/>
                        </div>
                    </div>
                    <div className="connection-details-item">
                        <div className="hours-details">
                            <div className={"hour transit-end"}>12:48</div>
                            <div className={"hour transit-start"}>13:00</div>
                        </div>
                        <div id={"transit-ellipse-icon"} className={"ellipse transit"}></div>
                        <div className="stop-details">
                            <p>Agrarna 01</p>
                        </div>
                    </div>
                    <div className="connection-details-item route">
                        <div className="transit-details">
                            <p>20 min</p>
                            <MoveDown/>
                        </div>
                            <div className="route-details">
                            <strong>6</strong>
                            <TramFront color={"red"}/>
                        </div>
                    </div>
                    <div className="connection-details-item">
                        <div className="hours-details">
                            <strong className={"hour end"}>13:20</strong>
                        </div>
                        <div id={"destination-ellipse-icon"} className={"ellipse"}/>
                        <strong>Kolobrzeska 02</strong>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default ConnectionListItemComponent;
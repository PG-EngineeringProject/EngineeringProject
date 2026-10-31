import './ConnectionComponent.css';
import {BikeIcon, BusFront, ChevronsRightIcon, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import {type CSSProperties, useMemo, useState, useSyncExternalStore} from "react";
// import {connectionSearchStore} from "../../stores/ConnectionSearchStore.ts";
import type {PlanEdge} from "../../models/connection/PlanEdge.ts";
import type {Leg} from "../../models/connection/Leg.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
import {tripStopsStore} from "../../stores/TripStopsStore.ts";
import {delayStore} from "../../stores/DelayStore.ts";
import {searchedTripStore} from "../../stores/SearchedTripStore.ts";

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
    //ConnectionSearch is not null here
    const connectionSearch = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot
    );

    const activeTrip = useSyncExternalStore(
        activeTripStore.subscribe,
        activeTripStore.getSnapshot
    )
    // console.log("List item");
    // console.log(JSON.parse(JSON.stringify(edge.node.legs)));
    const delays = useSyncExternalStore(
        delayStore.subscribe,
        delayStore.getSnapshot
    );
    const [departureTime, setDepartureTime] = useState<string>();
    const [arrivalTime, setArrivalTime] = useState<string>();
    const [styling,setStyling] = useState<CSSProperties>({border: "2px solid #fab14d"});
    const legs : Leg[] = useMemo(() => {
        let cutLegs: Leg[] = [];
        if(edge.node.legs[0].mode === 'WALK'){ //Leg describes transition between the same Stops, with different numbers
            const start = edge.node.legs[0].to.name.split(' ').slice(0, -1); //Remove stops number
            const searchStart = connectionSearch[0]!.name.split(' ').slice(0, -1);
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
            const searchEnd = connectionSearch[1]!.name.split(' ').slice(0, -1);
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
        // console.log("Planowy: "+ departuresIn)
        // console.log("Opóźniony: " +delayedDep)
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
             style = {!noBicycle ? styling : {}}
         onMouseEnter={()=>{setStyling({border: "2px solid #fa874d"})}}
         onMouseLeave={()=>{setStyling({border: "2px solid #fab14d"})}}>
            <div className="connection-details-container">
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[0]!.name}</div>
                </div>
                <div className="connection-routes-container">
                    <div
                        style={{backgroundColor: "#459822", border: "2px solid green"}}
                        className="connection-stop-time connection-route connection-route-item">
                        {extractHour(departureTime!)}
                    </div>
                    {getRoute(legs)}
                    <div
                        style={{backgroundColor: "#983a22", border: "2px solid red"}}
                        className="connection-stop-time connection-route-item">
                        {extractHour(arrivalTime!)}
                    </div>
                </div>
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[1]!.name}</div>
                </div>
            </div>
            <div className="connection-departure">
                {getDepartureTime()}
            </div>
        </div>
    );
}

export default ConnectionListItemComponent;
import {BikeIcon, BusFront, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import '../components/ConnectionComponent/ConnectionComponent.css';
import moment from 'moment';
import type {PlanConnectionPayload} from "../models/connection/PlanConnectionPayload.ts";
import type {MarkerPlace} from "../models/MarkerPlace.ts";
import type {PlanEdge} from "../models/connection/PlanEdge.ts";
import type {TripDelay} from "../models/connection/TripDelay.ts";
import type {Leg} from "../models/connection/Leg.ts";
export function getIcon(mode:string){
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

export function getEllipsis(type:string){
    switch(type){
        case 'source':
            return <div id={"source-ellipse-icon"} className={"ellipse"}></div>
        case 'destination':
            return <div id={"destination-ellipse-icon"} className={"ellipse"}></div>
        case 'transit':
            return <div style={{height:"10%"}} id={"transit-ellipse-icon"} className={"ellipse"}></div>
    }
}
export function compareTabs(tab1 : string[], tab2 : string[]){
    if(tab1.length != tab2.length) return false;
    for(let i = 0; i < tab1.length; i++){
        if(tab1[i] !== tab2[i]) return false;
    }
    return true;
}

export function areStopsRelated(stop1: string, stop2: string, shorten: number = 0){
    if(stop1.length != stop2.length) return false;
    for(let i = 0; i < stop2.length-shorten; i++){ //Check only name of the stops, without the number
        if(stop1[i] !== stop2[i]) return false;
    }
    return true;
}

export function includeDelay(departureTime : number, delay : number){
    const depMoment = moment.duration(departureTime).add(delay, 'minutes');
    return Number.parseInt(depMoment.asMinutes().toFixed());
}

export function getDelay(delay: string) : number{
    const delayInMinutes = moment.duration(delay).asMinutes().toFixed();
    return Number.parseInt(delayInMinutes);
}

//Returns time from date in display-ready format
//TODO https://www.geeksforgeeks.org/javascript/how-to-round-up-round-down-a-moment-to-nearest-minute/
export function extractHour(dateTime : string) : string{
    const date = moment(dateTime);
    const rounded = date.seconds() > 30 ? 1 : 0;
    date.seconds(0)
    return date.add(rounded, 'minute').format('HH:mm');
}

//Returns time difference between two moments
export function getTimeDiff(
    timeA: string | undefined,
    timeB: string | undefined
): number {
    if (!timeA || !timeB) {
        return 0;
    }
    const dateA = moment(timeA);
    const dateB = moment(timeB);
    let diff: moment.Duration;
    let durInSeconds: number;
    if (dateA.isBefore(dateB)) {
        diff = moment.duration(dateB.diff(dateA));
        durInSeconds = diff.asSeconds();
        return Math.floor(durInSeconds / 60) + (durInSeconds % 60 > 30 ? 1 : 0);
    } else {
        diff = moment.duration(dateA.diff(dateB));
        durInSeconds = diff.asSeconds();
        return (
            (Math.floor(durInSeconds / 60) + (durInSeconds % 60 > 30 ? 1 : 0)) * -1
        );
    }
}

//Returns moment 'minutes' later from 'date'
export function addMinutes(date : string, minutes : number){
    const dateObject = moment(date);
    dateObject.minutes(dateObject.minutes() + minutes);
    return dateObject.toISOString();
}


export function connectionMiddleware(planConnection : PlanConnectionPayload, searchedTrip : [MarkerPlace|null, MarkerPlace|null]) : [PlanEdge[], TripDelay[]]{
    //1
    const nonWalkingEdges = planConnection.planConnection.edges
        .filter((edge) => { //If any leg in the is non-walking = true
            return edge.node.legs.find(leg => ['TRAM','BUS','BICYCLE'].includes(leg.mode))
        })
        .map((node) => {
            let endStop:string = node.node.legs[node.node.legs.length-1].to.name;
            let startStop:string = node.node.legs[0].from.name;
            if(startStop === 'Origin'){
                startStop = searchedTrip[0]!.name; //Name of the searched trip starting stop
            }
            if(areStopsRelated(startStop, node.node.legs[0].to.name)){
                node.node.legs = [...node.node.legs].slice(1);
            }
            if(endStop === 'Destination'){
                endStop = searchedTrip[1]!.name; //Name of the searched trip destination stop
            }
            //Removal of redundant leg (Walking from A to A)
            if(areStopsRelated(node.node.legs[node.node.legs.length-1].from.name, endStop)){
                node.node.legs = [...node.node.legs].slice(0,-1);
            }
            return node;
        });
    return [nonWalkingEdges, planConnection.delays];
}

// function anomalyFilter(edge: PlanEdge): void{
//     edge.node.legs.map((leg,index) => {
//         if(leg.mode == 'WALK'){ //This assumes, there is no walking edge.
//             if(index==0){
//               //First walking leg handling
//                 const currArr = leg.to.arrival!.scheduledTime;
//                 const nextDep = edge.node.legs[]
//             }else{
//                 const prevArr = edge.node.legs[index-1].to.arrival!.scheduledTime;
//                 const currDep = leg.from.departure!.scheduledTime;
//                 const timeDiff = getTimeDiff(prevArr, currDep);
//                 if (timeDiff < 0){
//                     //There is an anomaly
//                 }
//             }
//
//         }
//     })
// }


//Function that update departures hours for every leg within an edge
export function edgeMiddleware(edge: PlanEdge, delays : TripDelay[]): [string,string,PlanEdge]{
    const tripStartHour: string = edge.node.legs[0].from.departure!.scheduledTime;
    //Setting departure delay for each leg
    //TODO #1 FOR EACH LEG CHECK IF THE FOLLOWING'S LEG DEPARTURE IS NOT BEFORE THE CURRENT'S ARRIVAL
    const filteredLegs = edge.node.legs.map((leg,index) => {
        if(index>0){ //TODO Solving #1
            const a = edge.node.legs[index-1].to.arrival!.scheduledTime;
            const d = leg.from.departure!.scheduledTime;
            const anomalyTimeDiff = getTimeDiff(a, d);
            if(anomalyTimeDiff < 0){ //There is an anomaly, departure should be after arrival. If the leg.mode === WALK it is not a problem, otherwise remove the node?
                if(leg.mode != 'WALK') return null;
                leg.from.departure!.scheduledTime = a;
                leg.to.arrival!.scheduledTime = addMinutes(leg.to.arrival!.scheduledTime, Math.abs(anomalyTimeDiff));
            }
        }
        //Add delay to leg if there is one
        const scheduled = leg.from.departure!.scheduledTime
        const estimated = leg.from.departure!.estimated ? leg.from.departure!.estimated!.time : undefined;
        leg.from.delay = getTimeDiff(scheduled, estimated);
        //We assume that the bus will not leave the stop before scheduled departure
        return leg;
    }).filter(leg => leg!==null);

    //TODO Recompute departure,arrival times with delays considered
    //handleDelays(filteredLegs, delays);

    edge.node.legs = filteredLegs;
    const tripEndHour: string = edge.node.legs[edge.node.legs.length-1].to.arrival!.scheduledTime;
    return [tripStartHour, tripEndHour, edge];
}
function handleDelays(legs : Leg[], delays: TripDelay[]): Leg[]{
    let currDelay : number = 0;
    let lastArrival : string = legs[0].from.departure!.scheduledTime;
    let index : number = 0;
    for(let l of legs){
        if (index == 0 && l.mode !== 'WALK'){
           continue;
        }
        let transitionStart = l.from.departure!.scheduledTime;
        let transitionEnd = l.to.arrival!.scheduledTime;

        if (getTimeDiff(lastArrival, transitionStart) < 0){ //lastArrival is before currDeparture
            if(l.mode !== 'WALK') return null;
            l.from.departure!.scheduledTime = addMinutes(l.from.departure!.scheduledTime, currDelay);
            l.to.arrival!.scheduledTime = addMinutes(l.to.arrival!.scheduledTime, currDelay);
        }
        let tmpDelay : TripDelay|null = null;
        if(['BUS','TRAM'].includes(l.mode)){
            tmpDelay = delays.find(del => {
                return del.tripId === l.trip.gtfsId;
            }) as TripDelay
        }
        currDelay = tmpDelay?.delay ?? 0;
        transitionStart = addMinutes(l.from.departure!.scheduledTime, currDelay);
        transitionEnd = addMinutes(l.to.arrival!.scheduledTime, currDelay);
        lastArrival = transitionEnd;
        l.from.departure!.scheduledTime = transitionStart;
        l.to.arrival!.scheduledTime = transitionEnd;
        index++;
    }
    return legs;
}
import {BikeIcon, BusFront, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import '../components/ConnectionComponent/ConnectionComponent.css';

import type {PlanConnectionPayload} from "../models/connection/PlanConnectionPayload.ts";
import type {MarkerPlace} from "../models/MarkerPlace.ts";
import type {PlanEdge} from "../models/connection/PlanEdge.ts";
import type {TripDelay} from "../models/connection/TripDelay.ts";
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
//Function checks if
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
    const fullMinutes = parseInt((delay/60).toFixed());
    const rounding = delay % 60;
    const result =  rounding > 30 ? (departureTime+fullMinutes+1) : (departureTime+fullMinutes);
    //console.log("Departure: " + result);
    return result;
}

export function extractHour(dateTime : string){
    const date = new Date(dateTime);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return (hours < 10 ? '0' + hours : hours) + ":" + (minutes < 10 ? '0' + minutes : minutes);
}

export function compareDepartures(a: PlanEdge, b: PlanEdge) {
    const aDep = new Date(a.node.start).getTime();
    const bDep = new Date(b.node.start).getTime();
    if(aDep === bDep){
        return 0;
    }else if(aDep < bDep){
        return -1;
    }else{
        return 1;
    }
}

//Returns how much time passes between startTime and destinationTime (in minutes)
export function getTimeDiff(startTime : string|undefined, destinationTime : string|undefined){
    if(!startTime || !destinationTime) return 0;
    const sH= new Date(startTime).getHours();
    const dH= new Date(destinationTime).getHours();
    const sM= new Date(startTime).getMinutes();
    const dM= new Date(destinationTime).getMinutes();
    const sS = new Date(startTime).getSeconds();
    const dS = new Date(destinationTime).getSeconds();
    let seconds : number = (60-sS) + dS;
    seconds = seconds > 30 ? 1 : 0;
    if(sH > dH){ //np. 23:05:45 -> 00:58:12 | 15s + 54min + 58 min 12s = 112min + 27s -> 112 min
        return (60*((23-sH)+dH) + (60-sM-1) + dM) + seconds;
    }
    if(sM > dM){ //np. 10:58:22 -> 12:01:09 |38s 1 min 61 min 9s = 62min 47s = 63min
        seconds = (60-sS) + dS;
        seconds = seconds > 30 ? 1 : 0;
        return (60*(dH-sH-1) + (60-sM-1) + dM) + seconds;
    }
    return 60*(dH-sH) + (dM-sM-1) + seconds; //np. 21:04:05 -> 22:23:24 | 55s 55 min 23min 24s = 78min 79s = 79min
}


//Function that works as a guard pipeline for every connection data anomaly (redundant legs)
//Function should return [nodeLegs(cleared and
// filtered)]
// Steps to cover:
// (ListPanelComponent)
// 1 Filtering nodes, leaving only those with tram,bus or bicycle leg (so the walk path is eliminated)
// 2 Save the delays for further calculations
// (ListItemComponent)
// 3 Check if the first leg is within the same stops (Dworzec Główny 01 - Dworzec Główny 02), if so remove it.
// There must be logic provided as follows -> If the first leg is walking from similar stops, then it must be checked
// if the following leg's departure is not delayed
//
//
// 4 Set an hour of connectionStart (legs[0].from.departure.scheduleTime) !!![MUST BE DONE ON A DEEPER LEVEL]!!!
// 5 Check if the last leg is within area of the same Stop (np. Dworzec Główny). Last leg will probably
//have 'Destination' as a to.name property, so name of the connection end must be provided. If the last leg is
//in the range of couple minutes walk
// (DetailsComponent)
// 6! Check if the one before last leg's to.name=='Destination'. If so remove the last redundant leg and set
// the connectionEnd time for new last leg's to.arrival.ScheduleTime
export function connectionMiddleware(planConnection : PlanConnectionPayload, searchedTrip : [MarkerPlace|null, MarkerPlace|null]) : [PlanEdge[], TripDelay[]]{
    //1
    const nonWalkingEdges = planConnection.planConnection.edges
        .filter((edge) => { //If any leg in the is non-walking = true
            return edge.node.legs.find(leg => ['TRAM','BUS','BICYCLE'].includes(leg.mode))
        })
        .map((node) => { //3 Remove walking stop, keep any other option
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
            //Removal of redundant leg
            if(areStopsRelated(node.node.legs[node.node.legs.length-1].from.name, endStop)){
                node.node.legs = [...node.node.legs].slice(0,-1);
            }
            return node;
        });
    return [nonWalkingEdges, planConnection.delays];
}

//Function that update departures hours for every leg within an edge
export function edgeMiddleware(edge: PlanEdge, delays : TripDelay[]): [string,string,PlanEdge]{
    const tripStartHour: string = edge.node.legs[0].from.departure!.scheduledTime;
    //Setting departure delay for each leg
    //TODO #1 FOR EACH LEG CHECK IF THE FOLLOWING'S LEG DEPARTURE IS NOT BEFORE THE CURRENT'S ARRIVAL
    const filteredLegs = edge.node.legs.map((leg,index) => {
        if(index>0){ //TODO Solving #1
            const a = edge.node.legs[index-1].to.arrival!.scheduledTime;
            const d = leg.from.departure!.scheduledTime;
            const timeDiff = getTimeDiff(a, d);
            const transitionTime = getTimeDiff(leg.from.departure!.scheduledTime, leg.to.arrival!.scheduledTime);
            if(timeDiff < 0){ //There is an anomaly, departure should be after arrival. If the leg.mode === WALK it is not a problem, otherwise remove the node?
                if(leg.mode != 'WALK') return null;
                leg.from.departure!.scheduledTime = a;
                const destDateObj = new Date(leg.to.arrival!.scheduledTime)
                destDateObj.setMinutes(destDateObj.getMinutes() + transitionTime); //TODO #2 Check what if there is an hour transition
                leg.to.arrival!.scheduledTime = destDateObj.toISOString();
            }

        }
        //Add delay to leg if there is one
        const scheduled = leg.from.departure!.scheduledTime
        const estimated = leg.from.departure!.estimated ? leg.from.departure!.estimated!.time : undefined;
        leg.from.delay = getTimeDiff(scheduled, estimated);
        return leg;
    }).filter(leg => leg!==null);
    edge.node.legs = filteredLegs;
    const tripEndHour: string = edge.node.legs[edge.node.legs.length-1].to.arrival!.scheduledTime;
    return [tripStartHour, tripEndHour, edge];
}

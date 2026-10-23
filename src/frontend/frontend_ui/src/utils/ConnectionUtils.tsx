import {BikeIcon, BusFront, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import '../components/ConnectionComponent/ConnectionComponent.css';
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
export function includeDelay(departureTime : number, delay : number){
    //console.log("Departure: " + departureTime + " and Delay: " + delay);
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

//In minutes
export function getTimeDiff(startTime : string, destinationTime : string){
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


import './ConnectionComponent.css';
import {BikeIcon, BusFront, ChevronsRightIcon, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import {type CSSProperties, useEffect, useMemo, useState, useSyncExternalStore} from "react";
import {connectionSearchStore} from "../../stores/ConnectionSearchStore.ts";
import type {PlanEdge} from "../../models/connection/PlanEdge.ts";
import type {Leg} from "../../models/connection/Leg.ts";
import {delayStore} from "../../stores/DelayStore.ts";
import type { Place } from '../../models/connection/Place.ts';

export interface ConnectionListItemProps {
    edge: PlanEdge;
}

function useHover(styleOnHover: CSSProperties, styleOnNotHover: CSSProperties={}) {
    const [style, setStyle] = useState<CSSProperties>(styleOnNotHover);
    const onMouseEnter = () => {setStyle(styleOnHover);}
    const onMouseLeave = () => {setStyle(styleOnNotHover);}
    return {style, onMouseEnter, onMouseLeave};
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
            return <EllipsisIcon />
    }
}
function compareTabs(tab1 : string[], tab2 : string[]){
    if(tab1.length != tab2.length) return false;
    for(let i = 0; i < tab1.length; i++){
        if(tab1[i] !== tab2[i]) return false;
    }
    return true;
}

function ConnectionListItemComponent({edge} : ConnectionListItemProps)  {
    //ConnectionSearch is not null here
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );
    const delays = useSyncExternalStore(
        delayStore.subscribe,
        delayStore.getSnapshot
    );
    const [from, setFrom] = useState<Place|null>(null);
    const [to, setTo] = useState<Place|null>(null);
    const [departureTime, setDepartureTime] = useState<string>();
    const [arrivalTime, setArrivalTime] = useState<string>();
    const hover = useHover({border:"2px solid #fa874d"},{border: "2px solid #fab14d"});

    const legs : Leg[] = useMemo(() => {
        let cutLegs : Leg[] = []
        if(edge.node.legs[0].mode === 'WALK'){ //Prawdopodobnie trzeba przejść na drugą stronę ulicy, pomijamy ten fakt
            const start = edge.node.legs[0].to.name.split(' ').slice(0, -1); //Remove stops number
            const searchStart = connectionSearchStore.getSnapshot()[0]!.name.split(' ').slice(0, -1);
            if(compareTabs(start, searchStart)){
                console.log("CUTTING START")
                console.log(edge.node.legs)
                 cutLegs =[...edge.node.legs].slice(1); //removing last element
                console.log(cutLegs)
                const depTime= edge.node.legs[1].from.departure!.scheduledTime;
                console.log(depTime)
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
            const searchEnd = connectionSearchStore.getSnapshot()[1]!.name.split(' ').slice(0, -1);
            console.log("CHECKING END")
            console.log(end, searchEnd);
            if(compareTabs(end, searchEnd)){
                console.log("CUTTING END")
                console.log(cutLegs)
                cutLegs = [...cutLegs].slice(0,-1); //remove last element
                console.log(cutLegs);
                const arrTime = cutLegs[cutLegs.length-1].to.arrival!.scheduledTime;
                console.log(arrTime);
                setArrivalTime(arrTime);
            }else {
                setArrivalTime(edge.node.end);
            }
        }else{
            setArrivalTime(edge.node.end);
        }
        return cutLegs;
    }, [edge]);

    //If there is no BUS or TRAM leg
    const onBicycle = !edge.node.legs.find((leg) => ['TRAM', 'BUS'].includes(leg.mode));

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
        if(routes.length > 2){
            return [routes.slice(0,3), <EllipsisIcon/>]
        }
        return routes;
    }
    const departuresIn = getTimeDiff(new Date().toISOString(), edge.node.legs[0].from.departure!.scheduledTime);

    console.log("Beginning of the Connection")
    console.log(edge.node.legs)
    console.log(legs)
    return (
        <div className="connection-list-item" {...onBicycle ? {...hover} : {}}>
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
                        style={{backgroundColor: "#983a22", border:"2px solid red"}}
                        className="connection-stop-time connection-route-item">
                        {extractHour(arrivalTime!)}
                    </div>
                </div>
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[1]!.name}</div>
                </div>
            </div>
            <div className="connection-departure">
                <strong>{!onBicycle ? (departuresIn > 0 ? departuresIn+" min" : "<1min") : ""}</strong>
                <div></div>
            </div>
        </div>
    );
}

export default ConnectionListItemComponent;
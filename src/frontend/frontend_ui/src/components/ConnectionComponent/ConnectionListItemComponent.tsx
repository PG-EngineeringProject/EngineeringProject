import './ConnectionComponent.css';
import {BusFront, ChevronsRightIcon, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import {useSyncExternalStore} from "react";
import {connectionSearchStore} from "../../stores/ConnectionSearchStore.ts";
import type {PlanEdge} from "../../models/connection/PlanEdge.ts";
import type {Leg} from "../../models/connection/Leg.ts";
import {delayStore} from "../../stores/DelayStore.ts";

export interface ConnectionListItemProps {
    edge: PlanEdge;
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
        default:
            return <EllipsisIcon />
    }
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
    console.log("Current delays");
    console.log(delays)

    return (
        <div className="connection-list-item">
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
                        style={{backgroundColor: "#983a22", border:"2px solid red"}}
                        className="connection-stop-time connection-route-item">
                        {extractHour(edge.node.end)}
                    </div>
                </div>
                <div className="connection-stop-item">
                    <div className="connection-stop-name">{connectionSearch[1]!.name}</div>
                </div>
            </div>
            <div className="connection-departure"><strong>{departuresIn > 0 ? departuresIn+" min" : "<1min"} </strong></div>
        </div>
    );
}

export default ConnectionListItemComponent;
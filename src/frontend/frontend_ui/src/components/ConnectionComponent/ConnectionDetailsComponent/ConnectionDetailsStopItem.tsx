import type {Leg} from "../../../models/connection/Leg.ts";
import {useSyncExternalStore} from "react";
import {connectionSearchStore} from "../../../stores/ConnectionSearchStore.ts";
import {extractHour, getEllipsis} from "../../../utils/ConnectionUtils.tsx";
import '../ConnectionComponent.css';
export interface ConnectionDetailsRouteItemProps {
    arrival : string;
    leg : Leg;
}

function ConnectionDetailsStopItem({arrival, leg}: ConnectionDetailsRouteItemProps) {
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );

    function renderHours(){
        if(leg.from.name === "Origin"){
            return <strong className={"hour start"}>{extractHour(leg.from.departure!.scheduledTime)}</strong>;
        }
        if(leg.to.name === "Destination"){
            return <strong className={"hour end"}>{extractHour(leg.to.arrival!.scheduledTime)}</strong>
        }
        return <>
            <div className={"hour transit-end"}>{extractHour(arrival)}</div>
            <div className={"hour transit-start"}>{extractHour(leg.from.departure!.scheduledTime)}</div>
        </>
    }

    function renderName(){
        if(leg.from.name === 'Origin'){
            return <strong>{connectionSearch[0]!.name}</strong>
        }
        if(leg.to.name === "Destination"){
            return <strong>{connectionSearch[1]!.name}</strong>
        }
        return <p>{leg.from.name}</p>
    }

    const type = () => {
        if(leg.from.name === "Origin") return 'source';
        if(leg.to.name === "Destination") return 'destination';
        return 'transit';
    }
    return (
        <div className="connection-details-item">
            <div className="hours-details">
                {renderHours()}
            </div>
            {getEllipsis(type())}
            <div className="stop-details">
                {renderName()}
            </div>
        </div>
    );
}

export default ConnectionDetailsStopItem;
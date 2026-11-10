import type {Leg} from "../../../models/connection/Leg.ts";
import {useSyncExternalStore} from "react";
import {connectionSearchStore} from "../../../stores/ConnectionSearchStore.ts";
import {extractHour, getEllipsis} from "../../../utils/ConnectionUtils.tsx";
import '../ConnectionComponent.css';
export interface ConnectionDetailsRouteItemProps {
    arrival : string;
    leg : Leg | null;
}

function ConnectionDetailsStopItem({arrival, leg}: ConnectionDetailsRouteItemProps) {
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );

    function renderHours(){
        if(!leg){
            return <div className={"hour end"}>{extractHour(arrival)}</div>
        }
        if(leg.from.name === "Origin" || leg.from.name === connectionSearch[0]!.name){ //Edge Case
            return <strong className={"hour start"}>{extractHour(leg.from.departure!.estimated.time)}</strong>;
        }
        return <>
            <div className={"hour transit-end"}>{extractHour(arrival)}</div>
            <div className={"hour transit-start"}>{extractHour(leg.from.departure!.estimated.time)}</div>
        </>
    }

    function renderName(){
        if(!leg){
            return <strong>{connectionSearch[1]!.name}</strong>
        }
        if(leg.from.name === 'Origin' || leg.from.name === connectionSearch[0]!.name){
            return <strong>{connectionSearch[0]!.name}</strong>
        }
        return <p>{leg.from.name}</p>
    }

    const type = () => {
        if(!leg) return 'destination';
        if(leg.from.name === "Origin" || leg.from.name === connectionSearch[0]!.name) return 'source';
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
import {MoveDown} from "lucide-react";
import type {Leg} from "../../../models/connection/Leg.ts";
import {getIcon} from "../../../utils/ConnectionUtils.tsx";
import '../ConnectionComponent.css';
import {getDelay, getTimeDiff} from "../../../utils/TimeUtils.ts";

export interface ConnectionDetailsRouteItemProps {
    leg: Leg;
}

function ConnectionDetailsRouteItem({leg}: ConnectionDetailsRouteItemProps) {
    const transitionTime = getTimeDiff(leg.from.departure!.estimated.time, leg.to.arrival!.estimated.time);
    function getDelayInfo(){
        const delay = getDelay(leg.from.departure!.estimated.delay);
        if(delay > 0){
            return <div className="transit-delay" style={{color: "red"}}>{"+ " + delay + " min"}</div>
        }else if (delay < 0){
            return <div className="transit-delay" style={{color: "#03e203"}}>{"-" + delay + " min"}</div>
        }
        return <></>
    }


    return (
        <div className="connection-details-item route">
            <div className="transit-details">
                <p>{transitionTime == 0 ? "<1 min" : transitionTime + " min"}</p>
                <MoveDown/>
            </div>
            <div className="route-details">
                <strong>{leg.route ? leg.route.shortName : ''}</strong>
                {getIcon(leg.mode)}
            </div>
            {getDelayInfo()}
        </div>
    );
}

export default ConnectionDetailsRouteItem;
import {MoveDown} from "lucide-react";
import type {Leg} from "../../../models/connection/Leg.ts";
import {getIcon, getTimeDiff} from "../../../utils/ConnectionUtils.tsx";
import '../ConnectionComponent.css';

export interface ConnectionDetailsRouteItemProps {
    leg: Leg;
}

function ConnectionDetailsRouteItem({leg}: ConnectionDetailsRouteItemProps) {
    return (
        <div className="connection-details-item route">
            <div className="transit-details">
                <p>{getTimeDiff(leg.from.departure!.estimated.time, leg.to.arrival!.estimated.time)} min</p>
                <MoveDown/>
            </div>
            <div className="route-details">
                <strong>{leg.route ? leg.route.shortName : ''}</strong>
                {getIcon(leg.mode)}
            </div>
        </div>
    );
}

export default ConnectionDetailsRouteItem;
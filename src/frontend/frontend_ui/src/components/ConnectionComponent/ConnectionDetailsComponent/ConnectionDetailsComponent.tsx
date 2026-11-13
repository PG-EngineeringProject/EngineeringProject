import {type CSSProperties, useSyncExternalStore} from "react";
import {activeNodeStore} from "../../../stores/ActiveNodeStore.ts";
import ConnectionDetailsStopItem from "./ConnectionDetailsStopItem.tsx";
import ConnectionDetailsRouteItem from "./ConnectionDetailsRouteItem.tsx";

export interface ConnectionDetailsComponentProps {
    detailsStyling : CSSProperties;
}
function ConnectionDetailsComponent({detailsStyling}: ConnectionDetailsComponentProps) {
    const node = useSyncExternalStore(
        activeNodeStore.subscribe,
        activeNodeStore.getSnapshot
    );

    function renderDetails(){
        if(!node) return <></>;
        return node.legs.map((leg,index) => {
           const arrival = (index===0) ? node.start : node.legs[index-1].to.arrival!.estimated.time;
           if(index === node.legs.length-1){
               return <>
                   <ConnectionDetailsStopItem arrival={arrival} leg={leg}/>
                   <ConnectionDetailsRouteItem leg={leg}/>
                   <ConnectionDetailsStopItem arrival={leg.to.arrival!.estimated.time} leg={null} />
               </>
           }
           return <>
               <ConnectionDetailsStopItem arrival={arrival} leg={leg}/>
               <ConnectionDetailsRouteItem leg={leg}/>
           </>
        });
    }

    return (
        <div
            style={detailsStyling}
            className="connection-details-container">
            {renderDetails()}
        </div>
    );
}

export default ConnectionDetailsComponent;
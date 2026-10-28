import {type CSSProperties, useSyncExternalStore} from "react";
import {activeNodeStore} from "../../../stores/ActiveNodeStore.ts";
import ConnectionDetailsStopItem from "./ConnectionDetailsStopItem.tsx";
import ConnectionDetailsRouteItem from "./ConnectionDetailsRouteItem.tsx";
import {connectionSearchStore} from "../../../stores/ConnectionSearchStore.ts";

export interface ConnectionDetailsComponentProps {
    detailsStyling : CSSProperties;
}
function ConnectionDetailsComponent({detailsStyling}: ConnectionDetailsComponentProps) {
    const node = useSyncExternalStore(
        activeNodeStore.subscribe,
        activeNodeStore.getSnapshot
    );
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );

    function renderDetails(){
        if(!node) return <></>;
        let flag = false;
        return node.legs.map((leg,index) => {
            //console.log(leg)
            if(flag) return <></>;
           const arrival = (index===0) ? "" : node.legs[index-1].to.arrival!.scheduledTime;
           if(index > 0 && node.legs[index-1].to.name === connectionSearch[1]!.name){ //Edge Case #2 (Redundant leg)
               flag=true;
               return <ConnectionDetailsStopItem arrival={leg.to.arrival!.scheduledTime} leg={null} />
           }
           if(index === node.legs.length-1){ //Last Element
               if((leg.from.name === connectionSearch[1]!.name)){ //Edge Case #1 (0 min walk from source to source)
                   return <ConnectionDetailsStopItem arrival={leg.to.arrival!.scheduledTime} leg={null} />
               }
               return <>
                   <ConnectionDetailsStopItem arrival={arrival} leg={leg}/>
                   <ConnectionDetailsRouteItem leg={leg}/>
                   <ConnectionDetailsStopItem arrival={leg.to.arrival!.scheduledTime} leg={null} />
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
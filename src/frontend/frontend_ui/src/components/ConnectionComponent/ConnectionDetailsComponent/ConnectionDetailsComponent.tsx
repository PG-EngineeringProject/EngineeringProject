import {type CSSProperties, JSX, useState, useSyncExternalStore} from "react";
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
    )
    function renderDetails(){
        if(!node) return <></>;
        return node.legs.map((leg,index) => {
            console.log(leg);
           if(index === 0){ //First element
               return <>
                   <ConnectionDetailsStopItem arrival={""} leg={leg}/>
                   <ConnectionDetailsRouteItem leg={leg}/>
               </>
           }
           const arrival = node.legs[index-1].to.arrival!.scheduledTime;
           if(index === node.legs.length-1){ //Last Element
               return <>
                   <ConnectionDetailsStopItem arrival={arrival} leg={leg}/>
                   <ConnectionDetailsRouteItem leg={leg}/>
                   <ConnectionDetailsStopItem arrival={leg.to.arrival!.scheduledTime} leg={null} />
               </>
           }
           //Time of arrival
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
            {/*<div className="connection-details-item">*/}
            {/*    <div className="hours-details">*/}
            {/*        <strong className={"hour start"}>12:45</strong>*/}
            {/*    </div>*/}
            {/*    <div id={"source-ellipse-icon"} className={"ellipse"}></div>*/}
            {/*    <div className="stop-details">*/}
            {/*        <strong>Abrahama 02</strong>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className="connection-details-item route">*/}
            {/*    <div className="transit-details">*/}
            {/*        <p>3 min</p>*/}
            {/*        <MoveDown/>*/}
            {/*    </div>*/}
            {/*    <div className="route-details">*/}
            {/*        <strong>181</strong>*/}
            {/*        <BusFront color={"blue"}/>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className="connection-details-item">*/}
            {/*    <div className="hours-details">*/}
            {/*        <div className={"hour transit-end"}>12:48</div>*/}
            {/*        <div className={"hour transit-start"}>13:00</div>*/}
            {/*    </div>*/}
            {/*    <div id={"transit-ellipse-icon"} className={"ellipse transit"}></div>*/}
            {/*    <div className="stop-details">*/}
            {/*        <p>Agrarna 02</p>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className="connection-details-item route">*/}
            {/*    <div className="transit-details">*/}
            {/*        <p>2 min</p>*/}
            {/*        <MoveDown/>*/}
            {/*    </div>*/}
            {/*    <div className="route-details">*/}
            {/*        <FootprintsIcon color={"yellow"}/>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className="connection-details-item">*/}
            {/*    <div className="hours-details">*/}
            {/*        <div className={"hour transit-end"}>12:48</div>*/}
            {/*        <div className={"hour transit-start"}>13:00</div>*/}
            {/*    </div>*/}
            {/*    <div id={"transit-ellipse-icon"} className={"ellipse transit"}></div>*/}
            {/*    <div className="stop-details">*/}
            {/*        <p>Agrarna 01</p>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className="connection-details-item route">*/}
            {/*    <div className="transit-details">*/}
            {/*        <p>20 min</p>*/}
            {/*        <MoveDown/>*/}
            {/*    </div>*/}
            {/*    <div className="route-details">*/}
            {/*        <strong>6</strong>*/}
            {/*        <TramFront color={"red"}/>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className="connection-details-item">*/}
            {/*    <div className="hours-details">*/}
            {/*        <strong className={"hour end"}>13:20</strong>*/}
            {/*    </div>*/}
            {/*    <div id={"destination-ellipse-icon"} className={"ellipse"}/>*/}
            {/*    <strong>Kolobrzeska 02</strong>*/}
            {/*</div>*/}
        </div>
    );
}

export default ConnectionDetailsComponent;
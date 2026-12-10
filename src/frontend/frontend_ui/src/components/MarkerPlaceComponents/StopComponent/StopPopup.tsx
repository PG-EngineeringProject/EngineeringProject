import "./StopPopup.css";
import type {Stop} from "../../../models/Stop.ts";
import {Popup} from "react-leaflet";
import type {Route} from "../../../models/Route.ts";
import RouteBadgeComponent from "../../RouteBadgeComponent/RouteBadgeComponent.tsx";

export interface StopPopupProps {
    stop: Stop;
}

function StopPopup({stop}: StopPopupProps) {
    return (
        <>
            <Popup
                closeButton={false}>
                <div className={"stop-popup-container"}>
                    <span className={"stop-popup-name"}>
                        {stop.name}
                    </span>
                    <div className={"stop-popup-routes"}>
                    {stop.routes.map((route: Route) => {
                        return (
                            <RouteBadgeComponent routeShortName={route.shortName} routeMode={route.mode}/>
                        );
                    })}
                    </div>
                </div>
            </Popup>
        </>
    )
}

export default StopPopup;
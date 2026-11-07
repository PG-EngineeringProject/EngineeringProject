import "./StopPopup.css";
import type {Stop} from "../../../models/Stop.ts";
import {Popup} from "react-leaflet";
import type {Route} from "../../../models/Route.ts";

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
                            <div
                                className={`route-popup-info ${route.shortName.startsWith("N") ? `number_Night_${route.mode}` :
                                    route.shortName.startsWith("T") || (route.shortName.startsWith("9") && route.shortName.length > 1) ? `number_SubTram_${route.mode}` :
                                        route.shortName.startsWith("6") && route.shortName.length > 1 ? `number_Season_${route.mode}` :
                                            `number_${route.mode}`}`}>{route.shortName}
                            </div>
                        );
                    })}
                    </div>
                </div>
            </Popup>
        </>
    )
}

export default StopPopup;
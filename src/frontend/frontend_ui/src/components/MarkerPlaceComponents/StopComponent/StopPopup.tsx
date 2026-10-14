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
                <div
                    style={{
                        textAlign: "center",
                    }}
                >
                    <strong>
                        {stop.name}
                    </strong>
                    {stop.routes.map((route: Route) => {
                        return (
                            <>
                                <div>
                                    <button
                                        className={`route-info ${route.shortName.startsWith("N") ? `number_Night_${route.mode}` :
                                            route.shortName.startsWith("T") ? `number_SubTram_${route.mode}` :
                                                route.shortName.startsWith("6") ? `number_Season_${route.mode}` :
                                                    `number_${route.mode}`}`}>{route.shortName}</button>
                                </div>
                            </>
                        );
                    })}
                </div>
            </Popup>
        </>
    )
}

export default StopPopup;
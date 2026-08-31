import type {Stop} from "../../../../models/Stop.ts";
import {Popup} from "react-leaflet";
import type {Route} from "../../../../models/Route.ts";

export interface StopPopupProps {
    stop: Stop;
}

function StopPopup({stop}: StopPopupProps) {
    return (
        <>
            <Popup
                closeButton={false}>
                <div>
                    <strong>
                        {stop.name}
                    </strong>
                    {stop.routes.map((route: Route) => {
                        return (
                            <>
                                <br/>
                                <button>{route.shortName}</button>
                            </>
                        );
                    })}
                </div>
            </Popup>
        </>
    )
}

export default StopPopup;
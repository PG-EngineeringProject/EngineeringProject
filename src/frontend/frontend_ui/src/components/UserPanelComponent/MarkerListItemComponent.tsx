import './MarkerListItemComponent.css'
import type {MarkerPlace} from "../../models/MarkerPlace.ts";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";

export interface MarkerListComponentProps {
    marker: MarkerPlace;
}

function MarkerListItemComponent({marker}: MarkerListComponentProps) {
    function stopVehicleType(isBusStop: boolean, isTramStop: boolean) {
        if (isBusStop) {
            if (isTramStop) {
                return "Autobus / Tramwaj";
            } else {
                return "Autobus";
            }
        } else {
            return "Tramwaj";
        }
    }

    if ('routes' in marker) {
        const stop = marker as Stop;
        const isBusStop = stop.routes.some(route => route.mode == 'BUS');
        const isTramStop = stop.routes.some(route => route.mode == 'TRAM');

        return (
            <>
                <div className={'marker-list-item'}>
                    <div className={"ellipse"}/>
                    <span className={'marker-title'}>{stop.name}</span>
                    <div className={'vehicle-type'}>
                        {isBusStop && isTramStop && "Autobus / Tramwaj"}
                        {isBusStop && !isTramStop && "Autobus"}
                        {!isBusStop && isTramStop && "Tramwaj"}
                    </div>
                </div>
            </>
        );
    }
    if ('rentalNetwork' in marker) {
        const bikeStation = marker as BikeStation;
        return (
            <>
                <div className={'marker-list-item'}>
                    <div className={"ellipse"}/>
                    <span className={'marker-title'}>{bikeStation.name}</span>
                    <div className={'vehicle-type'}>Rower</div>
                </div>
            </>
        );
    }
}

export default MarkerListItemComponent;
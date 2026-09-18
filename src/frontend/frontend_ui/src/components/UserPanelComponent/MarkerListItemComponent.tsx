import './MarkerListItemComponent.css'
import type {MarkerPlace} from "../../models/MarkerPlace.ts";
import type {Stop} from "../../models/Stop.ts";
import {Bike, BusFront, TramFront} from "lucide-react";
import {useSelectedMarkerPlaceContext} from "../../contexts/SelectedMarkerPlaceContext.ts";
import type {BikeStation} from "../../models/BikeStation.ts";

export interface MarkerListComponentProps {
  marker: MarkerPlace;
  switchView: Function;
}

function MarkerListItemComponent({marker}: MarkerListComponentProps) {
    const [, setSelectedMarker] = useSelectedMarkerPlaceContext();

    if ('routes' in marker) {
        const stop = marker as Stop;
        const isBusStop = stop.routes.some(route => route.mode == 'BUS');
        const isTramStop = stop.routes.some(route => route.mode == 'TRAM');

        return (
            <>
                <div
                  key={stop.gtfsId}
                  className={'marker-list-item'}
                     onClick={() => {
                                setSelectedMarker(marker)
                                switchView("routes", {id: stop.gtfsId, name:stop.name})
                      }
                             }>
                    <>
                        {isBusStop && isTramStop && <div className={"ellipse bus-tram-background"}/>}
                        {isBusStop && !isTramStop && <div className={"ellipse bus-background"}/>}
                        {!isBusStop && isTramStop && <div className={"ellipse tram-background"}/>}
                    </>
                     <div
              style={stop.name.length <= 28 ? {paddingTop: "12px"} : {}}
              className={"marker-title"}>{stop.name}</div>
                    <div className={'vehicle-type'}>
                        {isBusStop && isTramStop &&
                            <>
                                <BusFront className={'bus'}/>
                                <span style={{marginRight: '5px'}}/>
                                <TramFront className={'tram'}/>
                            </>}
                        {isBusStop && !isTramStop && <BusFront className={'bus'}/>}
                        {!isBusStop && isTramStop && <TramFront className={'tram'}/>}
                    </div>
                </div>
            </>
        );
    }
    if ('rentalNetwork' in marker) {
        const bikeStation = marker as BikeStation;
        return (
            <>
                <div className={'marker-list-item'}
                     onClick={() =>{
                setSelectedMarker(marker)}
                switchView("routes", null)
                             }>
                  
                            
                  <div className={"ellipse bike-background"}/>
                    <span className={'marker-title'}>{bikeStation.name}</span>
                    <div className={'vehicle-type'}>
                        <Bike className={'bike'}/>
                    </div>
                </div>
            </>
        );
    }
}

export default MarkerListItemComponent;

import './MarkerListItemComponent.css'
import type {MarkerPlace} from "../../../../../models/MarkerPlace.ts";
import {isBusStop, isStop, isTramStop, type Stop} from "../../../../../models/Stop.ts";
import {Bike, BusFront, TramFront} from "lucide-react";
import {type BikeStation, isBikeStation} from "../../../../../models/BikeStation.ts";
import {useViewContext} from "../../../../../contexts/ViewContext.ts";
import {Views} from "../../../../../utils/Views.ts";
import BusTramIcon from "../../../../BusTramMarkerIcon/BusTramIcon.tsx";
import {useSyncExternalStore} from "react";
import {selectedMarkerStore} from "../../../../MarkerPlaceComponents/SelectedMarkerStore.ts";
import {useSelectedMarkerPlaceContext} from "../../../../../contexts/SelectedMarkerPlaceContext.ts";

export interface MarkerListComponentProps {
    marker: MarkerPlace;
}

function MarkerListItemComponent({
                                     marker,
                                 }: MarkerListComponentProps) {
    const [,setView]= useViewContext();
    const [, setSelectedMarker] = useSelectedMarkerPlaceContext();
    useSyncExternalStore(selectedMarkerStore.subscribe, selectedMarkerStore.getSnapshot);

    if (isStop(marker)) {
        const stop = marker as Stop;
        const busStop = isBusStop(stop);
        const tramStop = isTramStop(stop);

        return (
            <>
                <div
                    key={stop.gtfsId}
                    className={'marker-list-item'}
                    onClick={() => {
                        selectedMarkerStore.setSelectedMarker(marker)
                        setSelectedMarker(marker)
                        setView(Views.ROUTES)
                    }
                    }>
                    <>
                        {busStop && tramStop && <div className={"ellipse bus-tram-background"}/>}
                        {busStop && !tramStop && <div className={"ellipse bus-background"}/>}
                        {!busStop && tramStop && <div className={"ellipse tram-background"}/>}
                    </>
                    <div
                        style={stop.name.length <= 28 ? {paddingTop: "12px"} : {}}
                        className={"marker-title"}>{stop.name}</div>
                    <div className={'vehicle-type'}>
                        {busStop && tramStop &&
                            <>
                                <BusTramIcon/>
                                {/*<BusFront className={'bus'}/>*/}
                                {/*<span style={{marginRight: '5px'}}/>*/}
                                {/*<TramFront className={'tram'}/>*/}
                            </>}
                        {busStop && !tramStop && <BusFront className={'bus'}/>}
                        {!busStop && tramStop && <TramFront className={'tram'}/>}
                    </div>
                </div>
            </>
        );
    }
    if (isBikeStation(marker)) {
        const bikeStation = marker as BikeStation;
        return (
            <>
                <div className={'marker-list-item'}
                     onClick={() => {
                         selectedMarkerStore.setSelectedMarker(marker)
                         setSelectedMarker(marker)
                         setView(Views.ROUTES)
                     }}>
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

import './MarkerListItemComponent.css'
import type {MarkerPlace} from "../../../../../models/MarkerPlace.ts";
import {isBusStop, isStop, isTramStop, type Stop} from "../../../../../models/Stop.ts";
import {Bike, BusFront, TramFront} from "lucide-react";
import {type BikeStation, isBikeStation} from "../../../../../models/BikeStation.ts";
import {useViewContext} from "../../../../../contexts/ViewContext.ts";
import {Views} from "../../../../../utils/Views.ts";
import BusTramIcon from "../../../../BusTramMarkerIcon/BusTramIcon.tsx";
import {useSyncExternalStore} from "react";
import {selectedMarkerStore} from "../../../../../stores/SelectedMarkerStore.ts";
import {searchedTripStore} from "../../../../../stores/SearchedTripStore.ts";

export interface MarkerListComponentProps {
    marker: MarkerPlace;
}

function MarkerListItemComponent({
                                     marker
                                 }: MarkerListComponentProps) {
    const [,setView]= useViewContext();
    // const [trip, ] = useTripContext();

    const searchedTrip = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot
    )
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
                        selectedMarkerStore.setSelectedMarker(marker);
                        if(searchedTrip[0] === undefined && searchedTrip[1] === undefined) setView(Views.ROUTES);
                    }
                    }>
                    <>
                        {busStop && tramStop && <div className={"ellipse bus-tram-background"}/>}
                        {busStop && !tramStop && <div className={"ellipse bus-background"}/>}
                        {!busStop && tramStop && <div className={"ellipse tram-background"}/>}
                    </>
                    <div
                        // style={stop.name.length <= 28 ? {paddingTop: "12px"} : {}}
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
                <div className={'marker-list-item bike-station-list-item'}
                     onClick={() => {
                         selectedMarkerStore.setSelectedMarker(marker)
                     }}>
                    <div className={"ellipse bike-background"}/>
                    <div className={'bike-station-list-details'}>
                        <span className={'marker-title'}>{bikeStation.name}</span>
                        {bikeStation.address && (
                            <span className={'bike-station-list-address'}>{bikeStation.address}</span>
                        )}
                    </div>
                    <div className={'vehicle-type'}>
                        <Bike className={'bike'}/>
                    </div>
                </div>
            </>
        );
    }
}

export default MarkerListItemComponent;

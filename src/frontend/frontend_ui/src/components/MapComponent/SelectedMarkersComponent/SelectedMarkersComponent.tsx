import {useSyncExternalStore} from "react";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {isStop, type Stop} from "../../../models/Stop.ts";
import StopComponent from "../../MarkerPlaceComponents/StopComponent/StopComponent.tsx";
import {type BikeStation, isBikeStation} from "../../../models/BikeStation.ts";
import BikeStationComponent from "../../MarkerPlaceComponents/BikeStationComponent/BikeStationComponent.tsx";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";

function SelectedMarkerComponent() {
    const selectedMarker = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        selectedMarkerStore.getSnapshot
    );

    const searchedTrip = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot,
    );

    console.log("SelectedMarkerComponent", selectedMarker?.id);

    return (
        <>
            {selectedMarker && isStop(selectedMarker) &&
                <StopComponent markerPlace={selectedMarker as Stop} forceVisibility={true}/>}
            {selectedMarker && isBikeStation(selectedMarker) &&
                <BikeStationComponent markerPlace={selectedMarker as BikeStation} forceVisibility={true}/>}
            {searchedTrip[0] && isStop(searchedTrip[0]) &&
                <StopComponent markerPlace={searchedTrip[0] as Stop} forceVisibility={true}/>}
            {searchedTrip[0] && isBikeStation(searchedTrip[0]) &&
                <BikeStationComponent markerPlace={searchedTrip[0] as BikeStation} forceVisibility={true}/>}
            {searchedTrip[1] && isStop(searchedTrip[1]) &&
                <StopComponent markerPlace={searchedTrip[1] as Stop} forceVisibility={true}/>}
            {searchedTrip[1] && isBikeStation(searchedTrip[1]) &&
                <BikeStationComponent markerPlace={searchedTrip[1] as BikeStation} forceVisibility={true}/>}
        </>
    );
}

export default SelectedMarkerComponent;
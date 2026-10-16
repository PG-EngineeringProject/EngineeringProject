import {useSyncExternalStore} from "react";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {isStop, type Stop} from "../../../models/Stop.ts";
import StopComponent from "../../MarkerPlaceComponents/StopComponent/StopComponent.tsx";
import {type BikeStation, isBikeStation} from "../../../models/BikeStation.ts";
import BikeStationComponent from "../../MarkerPlaceComponents/BikeStationComponent/BikeStationComponent.tsx";

function SelectedMarkerComponent() {
    const selectedMarker = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        selectedMarkerStore.getSnapshot
    );

    console.log("SelectedMarkerComponent", selectedMarker?.id);

    return (
        <>
            {selectedMarker && isStop(selectedMarker) &&
                <StopComponent markerPlace={selectedMarker as Stop} forceVisibility={true}/>}
            {selectedMarker && isBikeStation(selectedMarker) &&  <BikeStationComponent markerPlace={selectedMarker as BikeStation} forceVisibility={true}/>}
        </>
    );
}

export default SelectedMarkerComponent;
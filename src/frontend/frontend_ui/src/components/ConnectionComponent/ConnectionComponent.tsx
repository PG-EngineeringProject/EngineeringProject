import {Views} from "../../utils/Views.ts";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import {useViewContext} from "../../contexts/ViewContext.ts";
import './ConnectionComponent.css';
import {
    ArrowLeft
} from "lucide-react";
import ConnectionListPanelComponent from "./ConnectionListComponent/ConnectionListPanelComponent.tsx";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import {tripStopsStore} from "../../stores/TripStopsStore.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
import ConnectionDetailsComponent from "./ConnectionDetailsComponent/ConnectionDetailsComponent.tsx";

function ConnectionComponent(){
    const [view, setView] = useViewContext();

    function renderConnectionView(){
        switch(view){
            case Views.CONNECTION_DETAILS:
                return <ConnectionDetailsComponent />
            default:
                return <ConnectionListPanelComponent />
        }
    }

    return (
        <>
            <div className="connection-container">
                <div className="connection-container-item connection-return">
                    <ArrowLeft size={"1em"} color={"#a7a7a7"} onClick={() => {
                        setView(Views.MARKERS);
                        selectedMarkerStore.setSelectedMarker(null);
                        tripStopsStore.clearStops();
                        tripLinesStore.clearTrips();
                        activeTripStore.clearActiveTrip();
                    }
                    } className="return-button">
                        ⭠
                    </ArrowLeft>
                </div>
                <div className="connection-container-item">
                    {renderConnectionView()}
                </div>
            </div>
        </>
    );
}
export default ConnectionComponent;

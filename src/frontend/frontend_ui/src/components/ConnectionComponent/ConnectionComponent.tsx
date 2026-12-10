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
import {useState} from "react";
import {edgesStore} from "../../stores/EdgesStore.ts";

function ConnectionComponent(){
    const [, setView] = useViewContext();
    const [first, setFirst] = useState(5);
    const [displaySize, setDisplaySize] = useState<number>(5);

    function updateFirst(){
        setFirst(prev => prev+5);
    }

    function updateDisplaySize(){
        setDisplaySize(prev => prev+5);
    }

    return (
        <>
            <div
                data-testid='connection-container'
                className="connection-container">
                <div className="connection-container-item connection-return">
                    <ArrowLeft size={"1em"} color={"#a7a7a7"} onClick={() => {
                        setView(Views.MARKERS);
                        selectedMarkerStore.setSelectedMarker(null);
                        edgesStore.clearEdges();
                        tripStopsStore.clearStops();
                        tripLinesStore.clearTrips();
                        activeTripStore.clearActiveTrip();
                    }
                    } className="return-button">
                        ⭠
                    </ArrowLeft>
                </div>
                <div className="connection-container-item">
                    <ConnectionListPanelComponent first={first} updateFirst={updateFirst} displaySize={displaySize} updateDisplaySize={updateDisplaySize}/>
                </div>
            </div>
        </>
    );
}
export default ConnectionComponent;

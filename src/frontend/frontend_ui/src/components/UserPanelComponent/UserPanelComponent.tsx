import TripSearchPanelComponent from "./TripSearchComponent/TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./HeaderComponent/AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent/MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {Views} from "../../utils/Views.ts";
import {useDeferredValue, useState, useSyncExternalStore} from "react";
import RoutesListPanelComponent from "../RoutesComponent/RoutesListPanelComponent.tsx";
import {ViewContext} from "../../contexts/ViewContext.ts";
import ConnectionComponent from "../ConnectionComponent/ConnectionComponent.tsx";
import ConnectionDetailsComponent
    from "../ConnectionComponent/ConnectionDetailsComponent/ConnectionDetailsComponent.tsx";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";

export interface UserPanelComponentProps {
    isMobile: boolean;
    showPanel: any;
    stops: Stop[];
    bikeStations: BikeStation[];
}

function UserPanelComponent({
                                isMobile,
                                showPanel,
                                stops,
                                bikeStations,
                            }: UserPanelComponentProps) {
    const [view, setView] = useState<Views>(Views.MARKERS);
    const [inputText, setInputText] = useState<string>("");
    const deferredInput = useDeferredValue(inputText);
    const tripLinesMap = useSyncExternalStore(
        tripLinesStore.subscribe,
        tripLinesStore.getSnapshot
    )
    function renderView(){
        switch (view) {
            case Views.ROUTES:
                return (
                    <RoutesListPanelComponent/>
                );
            case Views.CONNECTION:
                return (
                    <ConnectionComponent />
                )
            case Views.CONNECTION_DETAILS:
                return(
                    <ConnectionDetailsComponent />
                )
            default:
                return (
                    <MarkersListPanelComponent
                        inputText={deferredInput}
                        stops={stops}
                        bikeStations={bikeStations}
                    />
                );
        }
    }
    console.log(`Current lines: ${Array.from(tripLinesMap.keys())}`)
    return (
        <div>
            <ViewContext.Provider value={{view, setView}}>
                <div className="user-panel">
                    <div className="user-panel-item">
                        <AppHeader show={true}/>
                    </div>
                    <div className="user-panel-item">
                        <TripSearchPanelComponent
                            setInputText={setInputText}
                        />
                    </div>
                    <div className="user-panel-item">{renderView()}
                    </div>
                    <div
                        style={!isMobile ? {display: "none"} : {}}
                        onClick={() => showPanel(false)}
                        className="user-panel-item panel-deactivation"
                    >
                        Show Map
                    </div>
                </div>
            </ViewContext.Provider>
        </div>
    );
}

export default UserPanelComponent;

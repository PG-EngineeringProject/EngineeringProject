import TripSearchPanelComponent from "./TripSearchComponent/TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./HeaderComponent/AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent/MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {Views} from "../../utils/Views.ts";
import {useDeferredValue, useState} from "react";
import RoutesListPanelComponent from "../RoutesComponent/RoutesListPanelComponent.tsx";
import {ViewContext} from "../../contexts/ViewContext.ts";
import { TripContext } from "../../contexts/TripContext.ts";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";
import ConnectionComponent from "../ConnectionComponent/ConnectionComponent.tsx";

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
    const [trip, setTrip] = useState<[MarkerPlace|null, MarkerPlace|null]>([null, null]);
    const [inputText, setInputText] = useState<string>("");
    const deferredInput = useDeferredValue(inputText);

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

    return (
        <div>
            <ViewContext.Provider value={{view, setView}}>
            <TripContext.Provider value={{trip,setTrip}}>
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
            </TripContext.Provider>
            </ViewContext.Provider>
        </div>
    );
}

export default UserPanelComponent;

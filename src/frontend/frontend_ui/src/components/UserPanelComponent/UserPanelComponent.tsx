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

    /*TODO
    * Currently focusing each bar causes whole MarkersList rerender
    * which is not acceptable as it causing freezes. Logic of start/destination Inputs
    *  must be relocated to TripSearchPanelComponent, ?activeElement aswell? Then
    * setting the MarkerAction.NONE should be moved too. UserPanel must be only
    * aware of inputText which should be passed as a state to TripSearchPanelComponent
    * */
    const [inputText, setInputText] = useState<string>("");
    const deferredInput = useDeferredValue(inputText);

    function renderView(){
        switch (view) {
            case Views.ROUTES:
                return (
                    <RoutesListPanelComponent/>
                );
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

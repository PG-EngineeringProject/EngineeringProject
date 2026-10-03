import TripSearchPanelComponent from "./TripSearchComponent/TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./HeaderComponent/AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent/MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {Views} from "../../utils/Views.ts";
import {MarkerAction} from '../../utils/MarkerAction.ts'
import {useMemo, useState} from "react";
import RoutesListPanelComponent from "../RoutesComponent/RoutesListPanelComponent.tsx";
import {ViewContext} from "../../contexts/ViewContext.ts";
import {useActiveElement} from "@reactuses/core";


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
    const [currentSearch, setCurrentSearch] = useState<string>("");

    const [trip, setTrip] = useState<[string,string]>(["",""]);
    const activeElement = useActiveElement<HTMLElement>();
    const activeElementId = useMemo(() => {
        return activeElement?.id;
    }, [activeElement]);

    function renderView() {
        switch (view) {
            case Views.ROUTES:
                return (
                    <RoutesListPanelComponent/>
                );
            default:
                return (
                    <MarkersListPanelComponent
                        inputText={inputText}
                        stops={stops}
                        bikeStations={bikeStations}/>
                );
        }
    }

    function chooseClickAction(action : string){ //TODO Implement logic
        switch(action){
            case MarkerAction.START:
                //handle search for starting point
                break;
            case MarkerAction.STOP:
                //handle search for destination point
                break;
            default:
                //switch to Route View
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
                            chooseClickAction={chooseClickAction}
                            setInputText={setInputText}/>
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

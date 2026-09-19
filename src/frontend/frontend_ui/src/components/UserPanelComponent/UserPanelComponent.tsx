import TripSearchPanelComponent from "./TripSearchComponent/TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./HeaderComponent/AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent/MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {Views} from "../../utils/Views.ts";
import {useState, createContext} from "react";
import type {CurrentStop} from '../../models/CurrentStop.ts';
import RoutesListPanelComponent from "../RoutesComponent/RoutesListPanelComponent.tsx";


export interface UserPanelComponentProps {
    isMobile: boolean;
    showPanel: any;
    stops: Stop[];
    bikeStations: BikeStation[];
}

export const ViewContext = createContext<Views>(Views.MARKERS);

function UserPanelComponent({
                                isMobile,
                                showPanel,
                                stops,
                                bikeStations,
                            }: UserPanelComponentProps) {
    const [view, setView] = useState<Views>(Views.MARKERS);
    const [currStop, setCurrStop] = useState<CurrentStop | null>({id: '', name: ''});


    function renderView() {
        switch (view) {
            case Views.ROUTES:
                return (
                    <ViewContext value={view}>
                        <RoutesListPanelComponent switchView={switchView}
                                                  currStop={currStop}
                        />;
                    </ViewContext>
                );
            default:
                return (
                    <ViewContext value={view}>
                        <MarkersListPanelComponent
                            stops={stops}
                            bikeStations={bikeStations}
                            switchView={switchView}
                        />
                    </ViewContext>
                );
        }
    }

    function switchView(name: string, currStop: CurrentStop) {
        if (name === "routes") {
            setView(Views.ROUTES);
            setCurrStop(currStop);
        } else {
            setView(Views.MARKERS);
            setCurrStop(null);
        }
    }

    return (
        <div>
            <div className="user-panel">
                <div className="user-panel-item">
                    <AppHeader show={true}/>
                </div>
                <div className="user-panel-item">
                    <TripSearchPanelComponent/>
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
        </div>
    );
}

export default UserPanelComponent;

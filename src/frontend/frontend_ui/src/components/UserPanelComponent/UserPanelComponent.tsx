import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";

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
    return (
        <div>
            <div className="user-panel">
                <div className="user-panel-item">
                    <AppHeader show={true}/>
                </div>
                <div className="user-panel-item">
                    <TripSearchPanelComponent show={true}/>
                </div>
                <div className="user-panel-item">
                    <MarkersListPanelComponent
                        stops={stops}
                        bikeStations={bikeStations}
                    />
                </div>
                <div
                    style={!isMobile ? {display: "none"} : {}}
                    onClick={showPanel(false)}
                    className="user-panel-item panel-deactivation"
                >
                    Show Map
                </div>
            </div>
        </div>
    );
}

export default UserPanelComponent;

import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import './user-panel.css';
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";

export interface UserPanelComponentProps {
    stops: Stop[];
    bikeStations: BikeStation[];
}

function UserPanelComponent({stops, bikeStations}: UserPanelComponentProps) {
    return (
        <>
            <div className={'user-panel'}>
                <AppHeader/>
                <TripSearchPanelComponent/>
                <MarkersListPanelComponent stops={stops} bikeStations={bikeStations}/>
            </div>
        </>
    );
}

export default UserPanelComponent;
import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import './user-panel.css';
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";

function UserPanelComponent() {
    return (
        <>
            <div className={'user-panel'}>
                <AppHeader/>
                <TripSearchPanelComponent/>
                <MarkersListPanelComponent/>
            </div>
        </>
    );
}

export default UserPanelComponent;
import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import './user-panel.css';
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";

function UserPanelComponent() {
    return (
        <>
            <div className={'user-panel'}
                 style={{float: "left", height: "100%", width: "25%", backgroundColor: "#1f1f1f"}}>
                <AppHeader/>
                <TripSearchPanelComponent/>
                <MarkersListPanelComponent/>
            </div>
        </>
    );
}

export default UserPanelComponent;
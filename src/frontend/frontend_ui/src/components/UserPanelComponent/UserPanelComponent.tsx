import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";

function UserPanelComponent() {
  return (
    <>
      <div className={"user-panel"}>
        <div className="user-panel-item">
          <AppHeader show={true} />
        </div>
        <div className="user-panel-item">
          <TripSearchPanelComponent show={true} />
        </div>
        <div className="user-panel-item">
          <MarkersListPanelComponent show={true} />
        </div>
      </div>
    </>
  );
}

export default UserPanelComponent;

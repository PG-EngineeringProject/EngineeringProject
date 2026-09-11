import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import "./user-panel.css";
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";

function UserPanelComponent() {
  return (
    <>
      <div className={"user-panel"}>
        <AppHeader show={true} />
        <TripSearchPanelComponent show={true} />
        <MarkersListPanelComponent show={true} />
      </div>
    </>
  );
}

export default UserPanelComponent;

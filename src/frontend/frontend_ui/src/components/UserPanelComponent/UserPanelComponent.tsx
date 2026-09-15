import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";

function UserPanelComponent({
  panelActive,
  setPanelActive,
}: {
  panelActive: boolean;
  setPanelActive: any;
}) {
  return (
    <div>
      {/* {panelActive ? (
        <div>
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
        </div>
      ) : (
        <div></div>
      )} */}
      <div className="user-panel">
        <div className="user-panel-item">
          <AppHeader show={true} />
        </div>
        <div className="user-panel-item">
          <TripSearchPanelComponent show={true} />
        </div>
        <div className="user-panel-item">
          <MarkersListPanelComponent show={true} />
        </div>
        <div
          onClick={() => setPanelActive(false)}
          className="user-panel-item panel-deactivation"
        >
          Show Map
        </div>
      </div>
    </div>
  );
}

export default UserPanelComponent;

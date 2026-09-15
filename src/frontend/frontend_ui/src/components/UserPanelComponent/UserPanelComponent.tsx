import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";

 export interface UserPanelComponentProps {
    stops: Stop[];
    bikeStations: BikeStation[];
}
              
function UserPanelComponent({
  panelActive,
  setPanelActive,
    stops,
    bikeStations
}: {
  panelActive: boolean;
  setPanelActive: any;
  stops: UserPanelComponentProps;
  bikeStations: UserPanelComponentProps;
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
          <MarkersListPanelComponent show={true} stops={stops} bikeStations={bikeStations}/>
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

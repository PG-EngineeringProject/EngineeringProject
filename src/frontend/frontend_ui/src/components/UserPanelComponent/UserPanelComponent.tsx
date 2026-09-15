import TripSearchPanelComponent from "./TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent.tsx";
import type { Stop } from "../../models/Stop.ts";
import type { BikeStation } from "../../models/BikeStation.ts";
import { Views } from "../../utils/Views.ts";
import { useState } from "react";

import RoutesListPanelComponent from "../RoutesComponent/RoutesListPanelComponent.tsx";
import { View } from "lucide-react";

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
  const [view, setView] = useState<Views>(Views.ROUTES);

  function renderView() {
    switch (view) {
      case Views.ROUTES:
        return (
          <>
            <RoutesListPanelComponent switchView={switchView} />;
          </>
        );
      default:
        return (
          <>
            <MarkersListPanelComponent
              stops={stops}
              bikeStations={bikeStations}
              switchView={switchView}
            />
          </>
        );
    }
  }

  function switchView(name: string) {
    if (name === "routes") {
      setView(Views.ROUTES);
    } else {
      setView(Views.MARKERS);
    }
  }

  return (
    <div>
      <div className="user-panel">
        <div className="user-panel-item">
          <AppHeader show={true} />
        </div>
        <div className="user-panel-item">
          <TripSearchPanelComponent show={true} />
        </div>
        <div className="user-panel-item">{renderView()}</div>
        <div
          style={!isMobile ? { display: "none" } : {}}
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

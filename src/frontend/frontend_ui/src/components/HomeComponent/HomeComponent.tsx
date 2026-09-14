import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";
import { useState } from "react";

import "./HomeComponent.css";

function HomeComponent() {
  return (
    <div className="home-page">
      <div className="home-page-item">
        <UserPanelComponent />
      </div>
      <div className="home-page-item">{/* <MapComponent /> */}</div>
    </div>
  );
}

export default HomeComponent;

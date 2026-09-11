import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";
import { useState } from "react";

function HomeComponent() {
  return (
    <div className="home-page">
      <UserPanelComponent />
      <MapComponent />
    </div>
  );
}

export default HomeComponent;

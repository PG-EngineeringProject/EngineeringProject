import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";
import { useState, useEffect } from "react";
import "./HomeComponent.css";

function HomeComponent() {
  const [isMobile, setIsMobile] = useState(false);
  const [panelActive, setPanelActive] = useState(true);
  useEffect(() => {
    if (window.innerWidth <= 480) {
      setIsMobile(true);
      console.log("Mobile mode");
    } else {
      console.log("Desktop mode");
    }
  }, []);

  return (
    <div className="home-page">
      {isMobile ? (
        <>
          {!panelActive ? (
            <div className="home-page-mobile">
              <div
                onClick={() => setPanelActive(true)}
                className="panel-activation"
              >
                Show Panel
              </div>
              <div className="home-page-mobile-item">
                <MapComponent />
              </div>
            </div>
          ) : (
            <div>
              <div className="home-page-item">
                <UserPanelComponent
                  panelActive={panelActive}
                  setPanelActive={setPanelActive}
                />
              </div>
              <div className="home-page-mobile-item">
                <MapComponent />
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="home-page-item">
            <UserPanelComponent
              panelActive={panelActive}
              setPanelActive={setPanelActive}
            />
          </div>
          <div className="home-page-item">
            <MapComponent />
          </div>
        </>
      )}
    </div>
  );
}

export default HomeComponent;

import "./TripSearchPanelComponent.css";

function TripSearchPanelComponent({ show }: { show: boolean }) {
  return (
    <>
      <div
        className="user-panel-subcomponent"
        style={
          show
            ? {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                transition: "1.5",
              }
            : { display: "none" }
        }
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div className="user-panel-search-bar">
            <div id={"source-ellipse-icon"} className={"ellipse"} />
            <input
              className="search-bar-input"
              placeholder="Przystanek startowy..."
            />
          </div>

          <div className="user-panel-search-bar">
            <div id={"destination-ellipse-icon"} className={"ellipse"} />
            <input
              className="search-bar-input"
              placeholder="Przystanek końcowy..."
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <button className={"button"}>⇅</button>
        </div>
      </div>
    </>
  );
}

export default TripSearchPanelComponent;

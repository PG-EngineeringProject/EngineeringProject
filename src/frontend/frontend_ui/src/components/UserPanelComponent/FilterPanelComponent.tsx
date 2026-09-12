import "./FilterPanelComponent.css";

function FilterPanelComponent() {
  return (
    <div
      className={"user-panel-subcomponent"}
      style={{
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div className={"buttons-board"}>
        <div>
          <button className={"filter-button all"}>Wszystkie</button>
        </div>
        <div>
          <button className={"filter-button bus"}>Autobus</button>
        </div>
        <div>
          <button className={"filter-button tram"}>Tramwaj</button>
        </div>
        <div>
          <button className={"filter-button bike"}>Rower</button>
        </div>
      </div>
    </div>
  );
}

export default FilterPanelComponent;

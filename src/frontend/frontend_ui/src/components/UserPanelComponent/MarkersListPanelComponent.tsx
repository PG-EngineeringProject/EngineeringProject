import FilterPanelComponent from "./FilterPanelComponent.tsx";
import MarkersListComponent from "./MarkersListComponent.tsx";

function MarkersListPanelComponent({ show }: { show: boolean }) {
  return (
    <div
      style={
        show
          ? { display: "flex", flexDirection: "column" }
          : { display: "none" }
      }
    >
      <FilterPanelComponent />
      <MarkersListComponent />
    </div>
  );
}

export default MarkersListPanelComponent;

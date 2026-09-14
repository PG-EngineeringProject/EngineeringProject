import FilterPanelComponent from "./FilterPanelComponent.tsx";
import MarkersListComponent from "./MarkersListComponent.tsx";
import "./MarkersListPanelComponent.css";

function MarkersListPanelComponent({ show }: { show: boolean }) {
  return (
    <div className="user-panel-markers-list">
      <div className="markers-list-item">
        <FilterPanelComponent />
      </div>
      <div className="markers-list-item">
        <MarkersListComponent />
      </div>
    </div>
  );
}

export default MarkersListPanelComponent;

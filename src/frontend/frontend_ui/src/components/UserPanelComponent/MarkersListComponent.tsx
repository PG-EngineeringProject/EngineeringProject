import "./MarkersListComponent.css";
import MarkerListItemComponent from "./MarkerListItemComponent.tsx";
import type { MarkerPlace } from "../../models/MarkerPlace.ts";
import {useMemo} from "react";

export interface MarkersListComponentProps {
  markers: MarkerPlace[];
  switchView: Function;
}
function MarkersListComponent({
  markers,
  switchView,
}: MarkersListComponentProps) {

  const markersList = useMemo(() =>{
    return markers.map((marker: MarkerPlace) => {
      return (
          <MarkerListItemComponent
              switchView={switchView}
              marker={marker}
          />
      );
    })
  }, [markers]);

  return (
    <div className="markers-list-container">
      <div className="markers-list">
        <div className="results-counter">{markers.length} wyników</div>
        <div>{markersList}</div>
      </div>
    </div>
  );
}

export default MarkersListComponent;

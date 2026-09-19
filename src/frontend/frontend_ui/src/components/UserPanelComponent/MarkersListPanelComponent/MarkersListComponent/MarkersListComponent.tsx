import "./MarkersListComponent.css";
import MarkerListItemComponent from "./ListItemComponent/MarkerListItemComponent.tsx";
import type {MarkerPlace} from "../../../../models/MarkerPlace.ts";

export interface MarkersListComponentProps {
    markers: MarkerPlace[];
    // switchView: Function;
}

function MarkersListComponent({
                                  markers,
                                  // switchView,
                              }: MarkersListComponentProps) {
    return (
        <div className="markers-list-container">
            <div className="markers-list">
                <div className="results-counter">{markers.length} wyników</div>
                <div>
                    {markers

                        .map((marker: MarkerPlace) => {
                            return (
                                <MarkerListItemComponent
                                    // switchView={switchView}
                                    marker={marker}
                                />
                            );
                        })}
                </div>
            </div>
        </div>
    );
}

export default MarkersListComponent;

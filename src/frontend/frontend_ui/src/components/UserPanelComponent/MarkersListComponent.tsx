import './MarkersListComponent.css'
import MarkerListItemComponent from "./MarkerListItemComponent.tsx";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";

export interface MarkersListComponentProps {
    markers: MarkerPlace[];
}

function MarkersListComponent({markers}: MarkersListComponentProps) {
    return (
        <>
            <div className={'results-counter user-panel-subcomponent'}>420 wyników</div>
            <div className={'markers-list user-panel-subcomponent'}>
                {
                    markers.map((marker: MarkerPlace) => {
                        return <MarkerListItemComponent marker={marker}/>
                    })
                }
            </div>
        </>
    );
}

export default MarkersListComponent;
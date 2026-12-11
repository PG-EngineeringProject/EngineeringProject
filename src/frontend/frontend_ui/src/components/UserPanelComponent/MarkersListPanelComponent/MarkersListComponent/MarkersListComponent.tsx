import "./MarkersListComponent.css";
import MarkerListItemComponent from "./ListItemComponent/MarkerListItemComponent.tsx";
import "./MarkersListComponent.css";
import {useEffect, useState} from 'react';
import {useInView} from 'react-intersection-observer';
import type {MarkerPlace} from "../../../../models/MarkerPlace.ts";

export interface MarkersListComponentProps {
    markers: MarkerPlace[];
}

function MarkersListComponent({
                                  markers,
                              }: MarkersListComponentProps) {

    const [markersCount, setMarkersCount] = useState(1);
    const { ref, inView } = useInView();

    useEffect(() => {
        if(inView){
            // console.log("INVIEW");
            setMarkersCount((prev) => prev + 1)
        }
    }, [inView, setMarkersCount]);

    //TODO add transition styling to display of the MarkersList
    return (
        <div className="markers-list-container">
            <div className="markers-list">
                <div data-testid='results-counter' className="results-counter">{markers.length} wyników</div>
                <div data-testid='markers-list'>
                    {markers
                        .slice(0, Math.min(markersCount*100, markers.length))
                        .map((marker: MarkerPlace) => {
                            return (
                                <MarkerListItemComponent
                                    marker={marker}
                                />
                            );
                        })}
                    <div className="markers-list-sentinel" ref={ref}>.</div>
                </div>
            </div>
        </div>
    );
}

export default MarkersListComponent;

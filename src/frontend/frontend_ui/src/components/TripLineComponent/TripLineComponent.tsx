import "./TripLineComponent.css"
import {Polyline} from "react-leaflet";
import polyline from '@mapbox/polyline';
import VehiclePositionComponent from "./VehiclePositionComponent/VehiclePositionComponent.tsx";
import {Fragment, useSyncExternalStore} from "react";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import type {TripLine} from "../../models/line/TripLine.ts";
import {TripMode} from "../../models/line/TripMode.ts";

function TripLineComponent() {
    const tripLinesMap = useSyncExternalStore(
        tripLinesStore.subscribe,
        tripLinesStore.getSnapshot
    )

    // const activeTrip = useSyncExternalStore(
    //     activeTripStore.subscribe,
    //     activeTripStore.getSnapshot
    // )

    const activeTrip = 1;

    if (activeTrip == null || activeTrip == undefined || !tripLinesMap.get(activeTrip)) {
        return null;
    }

    let i: number = 0;
    const tripLines: [TripLine, string][] = tripLinesMap.get(activeTrip)?.map((tripLine: TripLine) => {
        if (tripLine.tripMode == TripMode.WALK) {
            return [tripLine, "dashed"]
        } else {
            return [tripLine, String(i++)]
        }
    });

    return (
        <>
            {tripLines.map(([tripLine, className]: [TripLine, string]) => {
                const tripPolyline = tripLine.geometryLineEncoded ? polyline.decode(tripLine.geometryLineEncoded) : null;

                if (!tripPolyline) {
                    return null;
                }

                console.log(`Rendering tripLine for trip ${tripLine.id} ${tripLine.tripMode}`);

                return (
                    <Fragment key={tripLine.id}>
                        <Polyline
                            className={`tripline tripline-${className}`}
                            positions={tripPolyline}
                        />
                        <VehiclePositionComponent
                            tripId={tripLine.id}
                            tripLinePoints={tripPolyline}
                        />
                    </Fragment>
                );
            })}
        </>
    );
}

export default TripLineComponent;
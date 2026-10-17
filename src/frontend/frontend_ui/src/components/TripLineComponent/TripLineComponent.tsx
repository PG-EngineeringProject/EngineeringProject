import "./TripLineComponent.css"
import {Polyline} from "react-leaflet";
import polyline from '@mapbox/polyline';
import VehiclePositionComponent from "./VehiclePositionComponent/VehiclePositionComponent.tsx";
import {Fragment, useSyncExternalStore} from "react";
import {tripsStore} from "../../stores/TripsStore.ts";
import type {Trip} from "../../models/Trip.ts";

function TripLineComponent() {
    const tripsMap = useSyncExternalStore(
        tripsStore.subscribe,
        tripsStore.getSnapshot
    )

    return (
        <>
            {Array.from(tripsMap.values()).map((tripList: Trip[]) =>
                tripList.map((trip: Trip) => {
                    const tripEncoded = trip.tripGeometry?.points;
                    const tripPolyline = tripEncoded ? polyline.decode(tripEncoded) : null;

                    if (!tripPolyline) {
                        return null;
                    }

                    console.log(`Rendering tripLine for trip ${trip.gtfsId}`);

                    return (
                        <Fragment key={trip.gtfsId}>
                            <Polyline
                                className={"tripLine"}
                                positions={tripPolyline}
                            />
                            <VehiclePositionComponent
                                tripId={trip.gtfsId}
                                tripLinePoints={tripPolyline}
                            />
                        </Fragment>
                    );
                })
            )}
        </>
    );
}

export default TripLineComponent;
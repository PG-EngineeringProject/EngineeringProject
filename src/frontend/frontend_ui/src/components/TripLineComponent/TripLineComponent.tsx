import  "./TripLineComponent.css"
import {Polyline} from "react-leaflet";
import polyline from '@mapbox/polyline';
import VehiclePositionComponent from "./VehiclePositionComponent/VehiclePositionComponent.tsx";
import {useSyncExternalStore} from "react";
import {tripStore} from "../../stores/TripStore.ts";
import type {Trip} from "../../models/Trip.ts";

function TripLineComponent() {
    const tripsMap = useSyncExternalStore(
        tripStore.subscribe,
        tripStore.getSnapshot
    )

    return (
        <>
            {
                Array.from(tripsMap.values()).map((trip: Trip) => {
                    const tripEncoded = trip.tripGeometry.points;
                    const tripPolyline = tripEncoded != undefined ? polyline.decode(tripEncoded) : null
                    if (!tripPolyline) {
                        return null
                    }
                    console.log(`Rendering tripLine for trip ${trip.gtfsId}`);
                    return (
                        <>
                            <Polyline className={"tripLine"} positions={tripPolyline}/>
                            <VehiclePositionComponent tripId={trip.gtfsId} tripLinePoints={tripPolyline}/>
                        </>
                    );
                })
            }
        </>
    );
}

export default TripLineComponent;
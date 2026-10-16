import  "./TripLineComponent.css"
import {Polyline} from "react-leaflet";
import polyline from '@mapbox/polyline';
import {useSyncExternalStore} from "react";
import {tripStore} from "../../stores/TripStore.ts";

function TripLineComponent() {
    const tripEncoded = useSyncExternalStore(
        tripStore.subscribe,
        () => tripStore.getSnapshot()?.tripGeometry.points
    )

    const tripPolyline = tripEncoded != undefined ? polyline.decode(tripEncoded) : null

    return (
        <>
            {tripPolyline &&
                <Polyline className={"tripLine"} positions={tripPolyline}/>
            }
        </>
    );
}

export default TripLineComponent;
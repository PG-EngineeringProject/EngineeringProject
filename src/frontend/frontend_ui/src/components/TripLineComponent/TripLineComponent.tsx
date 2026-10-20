import "./TripLineComponent.css";
import { Polyline } from "react-leaflet";
import polyline from '@mapbox/polyline';
import VehiclePositionComponent from "./VehiclePositionComponent/VehiclePositionComponent.tsx";
import { Fragment, useEffect, useState, useSyncExternalStore } from "react";
import { tripLinesStore } from "../../stores/TripLinesStore.ts";
import type { TripLine } from "../../models/line/TripLine.ts";
import { TripMode } from "../../models/line/TripMode.ts";
import { fetchTrip } from "../../utils/Fetch.ts";

interface TripLineItemProps {
    tripLine: TripLine;
    className: string;
}

function TripLineItem({ tripLine, className }: TripLineItemProps) {
    const [routeTripPolyline, setRouteTripPolyline] = useState<[number, number][] | null>(null);

    const tripPolyline = tripLine.geometryLineEncoded
        ? (polyline.decode(tripLine.geometryLineEncoded) as [number, number][])
        : null;

    useEffect(() => {
        if (!tripLine.id) return;

        let isMounted = true;

        fetchTrip(tripLine.id)
            .then((t) => {
                if (isMounted && t?.tripGeometry?.points) {
                    const decoded = polyline.decode(t.tripGeometry.points) as [number, number][];
                    setRouteTripPolyline(decoded);
                }
            })
            .catch((err) => console.error(err));

        return () => {
            isMounted = false;
        };
    }, [tripLine.id]);

    if (!tripPolyline) {
        return null;
    }

    return (
        <Fragment key={tripLine.id}>
            <Polyline
                className={`tripline tripline-${className}`}
                positions={tripPolyline}
            />
            {routeTripPolyline && (
                <Polyline
                    className={`tripline-dashed tripline-${className}`}
                    positions={routeTripPolyline}
                />
            )}
            <VehiclePositionComponent
                tripId={tripLine.id}
                tripLinePoints={tripPolyline}
            />
        </Fragment>
    );
}

function TripLineComponent() {
    const tripLinesMap = useSyncExternalStore(
        tripLinesStore.subscribe,
        tripLinesStore.getSnapshot
    );

    const activeTrip = 1;

    if (activeTrip == null || !tripLinesMap.get(activeTrip)) {
        return null;
    }

    let i: number = 0;
    const tripLines: [TripLine, string][] = tripLinesMap.get(activeTrip)?.map((tripLine: TripLine) => {
        if (tripLine.tripMode === TripMode.WALK) {
            return [tripLine, "walk"];
        } else {
            return [tripLine, String(i++)];
        }
    }) ?? [];

    return (
        <>
            {tripLines.map(([tripLine, className]) => (
                <TripLineItem
                    key={tripLine.id}
                    tripLine={tripLine}
                    className={className}
                />
            ))}
        </>
    );
}

export default TripLineComponent;
import "./TripLineComponent.css";
import {Polyline} from "react-leaflet";
import VehiclePositionComponent from "./VehiclePositionComponent/VehiclePositionComponent.tsx";
import {Fragment, useSyncExternalStore} from "react";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import type {TripLine} from "../../models/line/TripLine.ts";
import {TripMode} from "../../models/line/TripMode.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
import {useQuery} from "@tanstack/react-query";
import {fetchPosition} from "../../utils/Fetch.ts";
import polyline from '@mapbox/polyline';

interface TripLineItemProps {
    tripLine: TripLine;
    className: string;
}

function calculateDistance2D(x1: number, y1: number, x2: number, y2: number): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

function nearestLinePointIndex(lineArray: [number, number][], point: [number, number]) {
    let nearestIndex = 0;
    lineArray.forEach((linePoint, index) => {
        if (
            calculateDistance2D(lineArray[nearestIndex][0], lineArray[nearestIndex][1], point[0], point[1])
            >
            calculateDistance2D(linePoint[0], linePoint[1], point[0], point[1])
        ) {
            nearestIndex = index;
        }
    });

    return nearestIndex;
}

function TripLineItem({tripLine, className}: TripLineItemProps) {
    const {data: vehiclePosition} = useQuery({
        queryKey: ["vehiclePosition", tripLine.id],
        queryFn: () => fetchPosition(tripLine.id),
        enabled: Boolean(tripLine.id),
    });

    const tripPolyline = polyline.decode(tripLine.geometryLineEncoded) as [number, number][];

    if (!tripLine.trip || !tripLine.trip.stops) {
        return (
            <Fragment key={tripLine.id}>
                <Polyline
                    className={`tripline tripline-${className}`}
                    positions={tripPolyline}/>
                <VehiclePositionComponent
                    tripId={tripLine.id}/>
            </Fragment>
        );
    }

    const {trip} = tripLine;
    const fullTripPolyline = polyline.decode(trip.tripGeometry.points) as [number, number][];

    const preTripStartIndex = (vehiclePosition && vehiclePosition.lat && vehiclePosition.lon)
        ? nearestLinePointIndex(fullTripPolyline, [vehiclePosition.lat, vehiclePosition.lon])
        : 0;

    const preTripEndIndex = fullTripPolyline.findIndex((point) => point[0] === tripPolyline[0][0] && point[1] === tripPolyline[0][1]);

    const dashedTrip = fullTripPolyline.slice(preTripStartIndex, preTripEndIndex);

    return (
        <Fragment key={tripLine.id}>
            <Polyline
                className={`tripline tripline-${className}`}
                positions={tripPolyline}/>
            {dashedTrip && (
                <Polyline
                    className={`tripline-dashed tripline-${className}`}
                    positions={dashedTrip}/>
            )}
            <VehiclePositionComponent
                tripId={tripLine.id}
            />
        </Fragment>
    );
}

function TripLineComponent() {
    const tripLinesMap = useSyncExternalStore(
        tripLinesStore.subscribe,
        tripLinesStore.getSnapshot
    );

    const activeTrip = useSyncExternalStore(
        activeTripStore.subscribe,
        activeTripStore.getSnapshot
    )

    if (activeTrip == null || !tripLinesMap.get(activeTrip)) {
        console.log("tripLinesMap.size ", tripLinesMap.size);
        return null;
    }

    let i: number = 0;
    const tripLines: [TripLine, string][] = tripLinesMap.get(activeTrip)?.map((tripLine: TripLine) => {
        if (tripLine.tripMode === TripMode.WALK) {
            return [tripLine, "walk"];
        } else {
            return [tripLine, String((i++)%4)];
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
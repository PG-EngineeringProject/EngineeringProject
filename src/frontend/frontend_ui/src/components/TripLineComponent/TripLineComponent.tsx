import "./TripLineComponent.css";
import {Polyline, useMap} from "react-leaflet";
import VehiclePositionComponent from "./VehiclePositionComponent/VehiclePositionComponent.tsx";
import {Fragment, useEffect, useSyncExternalStore} from "react";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";
import type {TripLine} from "../../models/line/TripLine.ts";
import {TripMode} from "../../models/line/TripMode.ts";
import {activeTripStore} from "../../stores/ActiveTripStore.ts";
import {useQuery} from "@tanstack/react-query";
import {fetchPosition} from "../../utils/Fetch.ts";
//@ts-expect-error leaflet
import polyline from '@mapbox/polyline';
import L from 'leaflet';
import 'leaflet-polylinedecorator';
import {renderToStaticMarkup} from "react-dom/server";
import {BikeIcon, BusFront, TramFront} from "lucide-react";
import type {Route} from "../../models/Route.ts";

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

function getLineIcon(tripMode: TripMode, route: Route | null, tripLineNum: string, size: number = 36) {
    const busLine = tripMode == TripMode.BUS;
    const tramLine = tripMode == TripMode.TRAM;
    const bikeLine = tripMode == TripMode.BIKE;

    const iconMarkup = renderToStaticMarkup(
        <div className={'line-badge'}>
            {bikeLine && <BikeIcon className={'line-icon'}/>}
            {busLine && <BusFront className={'line-icon'}/>}
            {tramLine && <TramFront className={'line-icon'}/>}
            {route && <span className={'line-number'}>{route.shortName}</span>}
        </div>
    );


    const iconSize: [number, number] = bikeLine ? [size, size] : [2*size, size];
    const iconAnchor: [number, number] = [size / 2, size / 2];
    const popupAnchor: [number, number] = [0, -size / 2];

    const className = `tripline-marker tripline-marker-${tripLineNum}`

    return L.divIcon({
        html: iconMarkup,
        className: className,
        iconSize: iconSize,
        iconAnchor: iconAnchor,
        popupAnchor: popupAnchor
    });
}

function TripLineItem({tripLine, className}: TripLineItemProps) {
    const map = useMap();

    const {data: vehiclePosition} = useQuery({
        queryKey: ["vehiclePosition", tripLine.id],
        queryFn: () => fetchPosition(tripLine.id),
        enabled: Boolean(tripLine.id),
    });

    const tripPolyline = polyline.decode(tripLine.geometryLineEncoded) as [number, number][];

    useEffect(() => {
        if (!map || tripPolyline.length < 2 || tripLine.tripMode==TripMode.WALK) return;

        const singleMarkerPattern = [
            {
                offset: '50%',
                repeat: 0,
                symbol: L.Symbol.marker({
                    rotate: false,
                    markerOptions: {
                        icon: getLineIcon(tripLine.tripMode, tripLine.route ? tripLine.route : null, className),
                        interactive: false
                    }
                })
            }
        ];
        //@ts-expect-error leaflet
        const decorator = L.polylineDecorator(polyline.decode(tripLine.geometryLineEncoded) as [number, number], {
            patterns: singleMarkerPattern
        }).addTo(map);

        return () => {
            map.removeLayer(decorator);
        };
    }, [map, tripPolyline, tripLine, className]);

    if (!tripLine.trip) {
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
        //console.log("NIE ZNALEZIONO", activeTrip);
        //console.log(activeTrip);
        return null;
    }

    //console.log("ZNALEZIONO", activeTrip);

    let i: number = 0;
    const tripLines: [TripLine, string][] = tripLinesMap.get(activeTrip)?.map((tripLine: TripLine) => {
        if (tripLine.tripMode === TripMode.WALK) {
            return [tripLine, "walk"];
        } else {
            return [tripLine, String((i++) % 4)];
        }
    }) ?? [];

    //console.log("Current trip lines")
    //console.log(tripLines)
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
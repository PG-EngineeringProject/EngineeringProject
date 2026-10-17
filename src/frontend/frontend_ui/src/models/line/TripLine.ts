import type {Trip} from "../Trip.ts";
import {toTripMode, type TripMode} from "./TripMode.ts";
import type {Leg} from "../connection/Leg.ts";

export interface TripLine {
    id: string;
    geometryLineEncoded: string;
    tripMode: TripMode
}

export function tripToTripLine(trip: Trip): TripLine {
    return {
        id: trip.gtfsId,
        geometryLineEncoded: trip.tripGeometry.points,
        tripMode: toTripMode(trip.route.mode)
    }
}

export function legToTripLine(leg: Leg): TripLine {
    return {
        id: leg.route ? leg.route.gtfsId : '',
        geometryLineEncoded: leg.legGeometry.points,
        tripMode: toTripMode(leg.mode)
    };
}
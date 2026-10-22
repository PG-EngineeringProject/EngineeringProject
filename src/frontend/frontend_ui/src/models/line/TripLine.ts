import type {Trip} from "../Trip.ts";
import {toTripMode, type TripMode} from "./TripMode.ts";
import type {Leg} from "../connection/Leg.ts";
import type {TransitTrip} from "../connection/TransitTrip.ts";

export interface TripLine {
    id: string;
    geometryLineEncoded: string;
    tripMode: TripMode;
    trip: TransitTrip | null
}

export function tripToTripLine(trip: Trip): TripLine {
    return {
        id: trip.gtfsId,
        geometryLineEncoded: trip.tripGeometry.points,
        tripMode: toTripMode(trip.route.mode),
        trip: null
    }
}

export function legToTripLine(leg: Leg): TripLine {
    console.log(leg)
    return {
        id: leg.trip ? leg.trip.gtfsId : leg.mode+(Math.random()*100),
        geometryLineEncoded: leg.legGeometry.points,
        tripMode: toTripMode(leg.mode),
        trip: leg.trip ? leg.trip : null
    };
}
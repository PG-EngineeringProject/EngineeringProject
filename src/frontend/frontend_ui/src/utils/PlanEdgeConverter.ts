import type {Trip} from "../models/Trip.ts";
import type {Leg} from "../models/connection/Leg.ts";

export function toTrip(leg: Leg): Trip{
    const trip: Trip = {
        gtfsId: leg.route ? leg.route.gtfsId : '',
        tripGeometry: {
            length: 0,
            points: leg.legGeometry.points
        }
    }

    return trip;
}
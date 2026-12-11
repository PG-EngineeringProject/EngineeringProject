import type { StopConnection } from "./StopConnection";
import type {TransitStoptime} from "./TransitStoptime.ts";
import type {TripGeometry} from "../Trip.ts";

export interface TransitTrip {
    gtfsId: string;
    stoptimes: TransitStoptime[]
    stops: StopConnection[]
    tripGeometry: TripGeometry;
}
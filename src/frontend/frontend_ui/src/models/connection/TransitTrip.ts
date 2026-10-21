import type { StopConnection } from "./StopConnection";
import type {TripGeometry} from "../Trip.ts";

export interface TransitTrip {
    gtfsId: string;
    tripGeometry: TripGeometry;
    stops: StopConnection[];
}
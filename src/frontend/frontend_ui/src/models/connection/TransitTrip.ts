import type { StopConnection } from "./StopConnection";
import type {TransitStoptime} from "./TransitStoptime.ts";

export interface TransitTrip {
    gtfsId: string;
    geometry: [number[]]
    stoptimes: TransitStoptime[]
    stops: StopConnection[]
}
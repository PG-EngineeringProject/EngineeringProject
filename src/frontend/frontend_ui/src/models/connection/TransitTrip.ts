import type { StopConnection } from "./StopConnection";

export interface TransitTrip {
    gtfsId: string;
    geometry: [number[]]
    stops: StopConnection[]
}
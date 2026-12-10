import type {StopConnection} from "./StopConnection.ts";

export interface TransitStoptime {
    realtimeDeparture: number;
    scheduledDeparture: number;
    departureDelay: number;
    realtime: boolean;
    headsign: string;
    trip: any;
    stop: StopConnection;
}
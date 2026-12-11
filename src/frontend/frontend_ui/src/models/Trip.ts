import type {Route} from "./Route.ts";
import type {Stop} from "./Stop.ts";

export interface Trip {
    activeDates:          string[];
    arrivalStoptime:      Stoptime;
    departureStoptime:    Stoptime;
    directionId:          string;
    gtfsId:               string;
    isReplacement:        boolean;
    pattern:              Pattern;
    route:                Route;
    routeShortName:       string;
    serviceId:            string;
    shapeId:              string;
    stops:                Stop[];
    stoptimes:            Stoptime[];
    tripHeadsign:         string;
    wheelchairAccessible: string;
    tripGeometry:         TripGeometry;
    geometry:             Array<number[]>;
}

export interface Stoptime {
    arrivalDelay:          number;
    departureDelay:        number;
    dropoffType:           string;
    headsign:              string;
    pickupType:            string;
    realtime:              boolean;
    realtimeArrival:       number;
    realtimeDeparture:     number;
    realtimeState:         string;
    scheduledArrival:      number;
    scheduledDeparture:    number;
    serviceDay:            number;
    stopPosition:          number;
    stopPositionInPattern: number;
    timepoint:             boolean;
}

export interface Pattern {
    code:        string;
    directionId: string;
    name:        string;
    headsign:    string;
}

export interface TripGeometry {
    length: number;
    points: string;
}
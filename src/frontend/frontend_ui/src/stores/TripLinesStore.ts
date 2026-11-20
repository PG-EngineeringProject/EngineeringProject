import type {TripLine} from "../models/line/TripLine.ts";

let tripLinesMap: Map<string, TripLine[]> = new Map<string, []>();
let listeners: (() => void)[] = [];

export const tripLinesStore = {
    getSnapshot() {
        return tripLinesMap;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setSingleTrip(tripLine: TripLine) {
        tripLinesMap = new Map<string, TripLine[]>();
        tripLinesMap.set('', [tripLine]);
        emitChange();
    },
    clearTrips() {
        tripLinesMap = new Map<string, TripLine[]>();
        emitChange();
    },
    clearTrip(edgeId: string) {
        const nTripLinesMap = new Map<string, TripLine[]>();
        Array.from(tripLinesMap.entries()).filter((entry) => {
            if(entry[0]===edgeId){
                nTripLinesMap.set(entry[0], entry[1]);
            }
        });
        tripLinesMap = nTripLinesMap;
        emitChange();
    },
    addTrip(key: string, value: TripLine) {
        const currentTrips = tripLinesMap.get(key) ?? [];
        const nextMap = new Map(tripLinesMap);
        nextMap.set(key, [...currentTrips, value]);
        tripLinesMap = nextMap;
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
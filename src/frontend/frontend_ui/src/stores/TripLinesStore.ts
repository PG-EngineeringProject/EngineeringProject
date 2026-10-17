import type {TripLine} from "../models/line/TripLine.ts";

let tripLinesMap: Map<number, TripLine[]> = new Map<number, []>();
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
        console.log("Setting single trip line", tripLine.id);
        tripLinesMap = new Map<number, TripLine[]>();
        tripLinesMap.set(0, [tripLine]);
        emitChange();
    },
    clearTrips() {
        tripLinesMap = new Map<number, TripLine[]>();
        emitChange();
    },
    addTrip(key: number, value: TripLine) {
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
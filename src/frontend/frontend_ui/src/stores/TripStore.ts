import type {Trip} from "../models/Trip.ts";

let tripMap: Map<string, Trip> = new Map<string, Trip>();
let listeners: (() => void)[] = [];

export const tripStore = {
    getSnapshot() {
        return tripMap;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setTrip(key: string, value: Trip) {
        tripMap = new Map<string, Trip>();
        tripMap.set(key, value);
        emitChange();
    },
    clearTrips() {
        tripMap = new Map<string, Trip>();
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
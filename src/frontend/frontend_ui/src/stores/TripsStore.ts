import type {Trip} from "../models/Trip.ts";

let tripsMap: Map<number, Trip[]> = new Map<number, []>();
let listeners: (() => void)[] = [];

export const tripsStore = {
    getSnapshot() {
        return tripsMap;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setSingleTrip(trip: Trip) {
        console.log(`Adding single Trip to tripsStore: ${trip}`);
        tripsMap = new Map<number, Trip[]>();
        tripsMap.set(0, [trip]);
        emitChange();
    },
    clearTrips() {
        tripsMap = new Map<number, Trip[]>();
        emitChange();
    },
    addTrip(key: number, value: Trip) {
        const currentTrips = tripsMap.get(key) ?? [];
        const nextMap = new Map(tripsMap);
        nextMap.set(key, [...currentTrips, value]);
        tripsMap = nextMap;
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
import type {Trip} from "../../models/Trip.ts";

let trip: Trip | null = null;
let listeners: (() => void)[] = [];

export const tripStore = {
    getSnapshot() {
        return trip;
    },
    subscribe(listener: () => void) { //listener function will be provided by react
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setTrip(t: Trip | null) {
        trip = t;
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
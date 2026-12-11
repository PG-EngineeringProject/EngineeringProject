import type {MarkerPlace} from "../models/MarkerPlace.ts";

let searchedTrip: [MarkerPlace | null, MarkerPlace | null] = [null, null];
let listeners: (() => void)[] = [];

export const searchedTripStore = {
    getSnapshot() {
        return searchedTrip;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setTrip(source: MarkerPlace | null, destination: MarkerPlace | null) {
        searchedTrip = [source, destination];
        emitChange()
    },
    setTripSource(source: MarkerPlace | null) {
        searchedTrip = [source, searchedTrip[1]];
        emitChange()
    },
    setTripDestination(destination: MarkerPlace | null) {
        searchedTrip = [searchedTrip[0], destination];
        emitChange()
    },
    clearTrip() {
        searchedTrip = [null, null];
        emitChange()
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
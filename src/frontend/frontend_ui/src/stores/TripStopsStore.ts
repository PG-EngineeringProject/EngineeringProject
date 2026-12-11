import type {StopConnection} from "../models/connection/StopConnection.ts";

let tripStopsList: StopConnection[] = []
let listeners: (() => void)[] = [];

export const tripStopsStore = {
    getSnapshot() {
        return tripStopsList;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    addStop(stop: StopConnection) {
        const currentStops = tripStopsList;
        tripStopsList = [...currentStops, stop];
        //console.log(tripStopsList);
        emitChange();
    },
    setStops(stops: StopConnection[]) {
        tripStopsList = stops;
        //console.log(tripStopsList);
        emitChange();
    },
    clearStops() {
        tripStopsList = [];
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
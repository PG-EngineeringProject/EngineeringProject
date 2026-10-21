import type {MarkerPlace} from "../models/MarkerPlace.ts";

let selectedMarker: MarkerPlace | null = null;
let listeners: (() => void)[] = [];

export const selectedMarkerStore = {
    getSnapshot() {
        return selectedMarker;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setSelectedMarker(marker: MarkerPlace | null) {
        //console.log(`Setting selectedMarker in store on: ${marker?.id}`);
        selectedMarker = marker;
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
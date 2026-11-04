import {MarkerAction} from "../utils/MarkerAction.ts";

let activeInputBar: MarkerAction = MarkerAction.NONE;
let listeners: (() => void)[] = [];

export const activeTripSearchInputBarStore = {
    getSnapshot() {
        return activeInputBar;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setActiveInputBar(markerAction: MarkerAction) {
        activeInputBar = markerAction;
        emitChange();
    },
    clearActiveInputBar() {
        activeInputBar = MarkerAction.NONE;
        emitChange();
    },
    isSet(){
        return activeInputBar != MarkerAction.NONE
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
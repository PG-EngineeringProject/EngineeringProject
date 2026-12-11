import type {VehiclePosition} from "../models/VehiclePosition.ts";

let vehiclePos: VehiclePosition | null = null;
let listeners: (() => void)[] = [];

export const vehiclePositionStore = {
    getSnapshot() {
        return vehiclePos;
    },
    subscribe(listener: () => void) { //listener function will be provided by react
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setPosition(vp: VehiclePosition | null) {
        vehiclePos = vp;
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
import type { TripDelay } from "../models/connection/TripDelay";

let delays : TripDelay[] = [];
let listeners : (() => void)[] = []

export const delayStore = {
    getSnapshot(){
        return delays;
    },
    setDelays(d: TripDelay[]){
        delays = [...d];
        emitChange();
    },
    subscribe(listener : () => void){
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter(l => l !== listener);
        }

    }
}

function emitChange(){
    for(const listener of listeners){
        listener();
    }
}
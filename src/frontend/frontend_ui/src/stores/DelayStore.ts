import type {TripDelay} from "../models/connection/TripDelay.ts";

let delays : TripDelay[] = [];
let listeners : (() => void)[] = []

export const delayStore = {
    getSnapshot(){
        return delays;
    },
    setDelays(delays: Map<string, number>[]){
        delays = [...delays];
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
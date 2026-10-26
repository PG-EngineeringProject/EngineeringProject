import type { MarkerPlace } from "../models/MarkerPlace";

let search : [MarkerPlace|null, MarkerPlace|null] = [null, null]
let listeners: (() => void)[] = [];
export const connectionSearchStore={
    getSnapshot(){
        return search;
    },
    subscribe(listener : () => void){
        listeners = [...listeners, listener];
        return () => {
            listeners.filter((l) => l !== listener);
        }
    },
    setSearch(s:[MarkerPlace|null, MarkerPlace|null] ){
        search = s;
        emitChange();
    },
    clearSearch(){
        search = [null, null];
        emitChange();
    }
}

function emitChange(){
    for(const listener of listeners){
        listener();
    }
}
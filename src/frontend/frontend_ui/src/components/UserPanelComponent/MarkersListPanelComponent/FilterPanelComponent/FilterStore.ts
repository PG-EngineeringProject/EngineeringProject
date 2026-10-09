import {MarkerFilter} from "../../../../utils/MarkerFilter.ts";


let filter: MarkerFilter = MarkerFilter.ALL;
let listeners: (() => void)[] = []
export const filterStore = {
    getSnapshot(){
        return filter;
    },
    subscribe(listener: () => void){
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setFilter(newFilter: MarkerFilter){
        filter = newFilter;
        emitChange();
    }
}
function emitChange(){
    for (const listener of listeners){
        listener()
    }
}
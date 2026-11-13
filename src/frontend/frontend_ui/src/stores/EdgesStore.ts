import type {PlanEdge} from "../models/connection/PlanEdge.ts";

let edges : PlanEdge[] = []
let listeners : (() => void)[] = []
export const edgesStore = {
    getSnapshot(){
        return edges;
    },
    setEdges(e: PlanEdge[]){
        edges = [...e];
        emitChange();
    },
    subscribe(listener: ()=>void){
        listeners = [...listeners, listener];
        return () => listeners.filter(l => l !== listener);
    }
}

function emitChange(){
    for (const listener of listeners) {
        listener()
    }
}
import type {PlanConnection} from "../models/connection/PlanConnection.ts";
let planConnection: PlanConnection | null = null;
let listeners: (() => void)[] = [];

export const connectionStore = {
    getSnapshot(){
        return planConnection;
    },
    subscribe(listener: ()=>void){
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setPlanConnection(conn: PlanConnection|null){
        planConnection = conn;
        emitChange();
    }
}

function emitChange(){
    for(const listener of listeners){
        listener();
    }
}
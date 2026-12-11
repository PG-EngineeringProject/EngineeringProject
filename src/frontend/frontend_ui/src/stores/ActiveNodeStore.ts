import type {PlanNode} from "../models/connection/PlanNode.ts";


let activeNode : PlanNode|null=null;
let listeners : (()=>void)[] = [];

export const activeNodeStore = {
    getSnapshot(){
        return activeNode;
    },
    subscribe(listener:()=>void){
        listeners = [...listeners,listener];
        return () => {
            listeners = listeners.filter(l=>l!==listener);
        }
    },
    setActiveNode(active:PlanNode){
        activeNode = active;
        emitChange();
    }
}

function emitChange(){
    for(const listener of listeners){
        listener();
    }
}
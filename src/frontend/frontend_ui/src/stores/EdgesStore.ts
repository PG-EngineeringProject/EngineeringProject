import type {PlanEdge} from "../models/connection/PlanEdge.ts";
import {getTimeDiff} from "../utils/TimeUtils.ts";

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
    addEdges(e: PlanEdge[]){
        const currEdges : Map<string, PlanEdge> = new Map();
        edges.forEach(edge => {
            currEdges.set(edge.node.id, edge);
        });
        e.forEach((nEdge : PlanEdge) => {
            if(!currEdges.has(nEdge.node.id)){
                currEdges.set(nEdge.node.id, nEdge);
            }
        })
        edges = Array.from(currEdges.values())
            .filter((edge:PlanEdge) => {
                const timeToDeparture = getTimeDiff(new Date().toISOString(), edge.node.legs[0].from.departure!.estimated.time);
                if(timeToDeparture<0) return false;
                return true
            });
        emitChange();
    },
    subscribe(listener: ()=>void){
        listeners = [...listeners, listener];
        return () => listeners.filter(l => l !== listener);
    },
    clearEdges(){
        edges = []
        emitChange();
    }
}

function emitChange(){
    for (const listener of listeners) {
        listener()
    }
}
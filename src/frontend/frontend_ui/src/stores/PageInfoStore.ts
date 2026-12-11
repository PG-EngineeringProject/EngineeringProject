import type {PageInfo} from "../models/connection/PageInfo.ts";

let pageInfo: PageInfo|null = null;
let listeners: (()=>void)[] = []
export const pageInfoStore = {
    getSnapshot(){
        return pageInfo;
    },
    setPageInfo(pI: PageInfo|null){
        pageInfo = pI;
        emitChange();
    },
    subscribe(l: ()=>void){
        listeners = [...listeners, l];
        return () => listeners.filter((listener)=> listener !== l);
    },
}

function emitChange(){
    for(const listener of listeners){
        listener();
    }
}
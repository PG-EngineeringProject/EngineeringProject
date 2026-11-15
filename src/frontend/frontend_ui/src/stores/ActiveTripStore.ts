let activeTrip: string | null = null;
let listeners: (() => void)[] = [];

export const activeTripStore ={
    getSnapshot() {
        return activeTrip;
    },
    subscribe(listener: () => void) {
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        }
    },
    setActiveTrip(num: string) {
        activeTrip = num;
        emitChange();
    },
    clearActiveTrip(){
        activeTrip=null;
        emitChange();
    }
}

function emitChange() {
    for (const listener of listeners) {
        listener();
    }
}
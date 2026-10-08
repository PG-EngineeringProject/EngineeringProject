import {createContext, type Dispatch, type SetStateAction, useContext} from "react";
import type {MarkerPlace} from "../models/MarkerPlace.ts";

interface TripContextType {
    trip: [MarkerPlace|null,MarkerPlace|null];
    setTrip: Dispatch<SetStateAction<[MarkerPlace|null,MarkerPlace|null]>>
}

export const TripContext = createContext<TripContextType | undefined>(undefined);

export function useTripContext(){
    const context = useContext(TripContext);
    if(context === undefined) {
        throw new Error("useTripContext must be used within TripContext");
    }
    return [context.trip, context.setTrip] as const;
}
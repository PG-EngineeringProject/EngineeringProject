import {createContext, type Dispatch, type SetStateAction, useContext} from "react";
import type {MarkerPlace} from "../models/MarkerPlace.ts";

interface SelectedMarkerPlaceContextType {
    selectedMarker: MarkerPlace | null;
    setSelectedMarker: Dispatch<SetStateAction<MarkerPlace | null>>;
}

export const SelectedMarkerPlaceContext =
    createContext<SelectedMarkerPlaceContextType | undefined>(undefined);

export function useSelectedMarkerPlaceContext() {
    const context = useContext(SelectedMarkerPlaceContext);

    if (context === undefined) {
        throw new Error("useSelectedMarkerPlaceContext must be used within a SelectedMarkerPlaceContext");
    }

    return [context.selectedMarker, context.setSelectedMarker] as const;
}
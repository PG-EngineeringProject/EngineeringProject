import {createContext, type Dispatch, type SetStateAction, useContext} from "react";
import {Views} from "../utils/Views.ts";

interface ViewContextType{
    view: Views;
    setView: Dispatch<SetStateAction<Views>>;
}

export const ViewContext = createContext<ViewContextType | undefined>(undefined);

export function useViewContext() {
    const context = useContext(ViewContext);

    if(context === undefined) {
        throw new Error("useViewContext must be used within ViewContext.");
    }

    return [context.view, context.setView] as const;
}
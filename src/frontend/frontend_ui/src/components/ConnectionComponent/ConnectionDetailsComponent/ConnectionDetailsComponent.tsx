import {useSyncExternalStore} from "react";
import {activeNodeStore} from "../../../stores/ActiveNodeStore.ts";

export interface ConnectionDetailsComponentProps {

}

function ConnectionDetailsComponent(){

    const node = useSyncExternalStore(
        activeNodeStore.subscribe,
        activeNodeStore.getSnapshot
    )

    return (
        <>
            Hello World
        </>
    );

}

export default ConnectionDetailsComponent;
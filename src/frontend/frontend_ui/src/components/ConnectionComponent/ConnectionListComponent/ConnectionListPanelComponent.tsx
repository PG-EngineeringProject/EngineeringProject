import '../ConnectionComponent.css';

import ConnectionListItemComponent from "./ConnectionListItemComponent.tsx";
import {useEffect, useSyncExternalStore} from "react";
import {fetchConnection} from "../../../utils/Fetch.ts";
import {connectionSearchStore} from "../../../stores/ConnectionSearchStore.ts";
import {useQuery} from "@tanstack/react-query";
import {delayStore} from "../../../stores/DelayStore.ts";
import {connectionMiddleware} from "../../../utils/ConnectionUtils.tsx";
import {edgesStore} from "../../../stores/EdgesStore.ts";

function ConnectionListPanelComponent() {
    const edges = useSyncExternalStore(
        edgesStore.subscribe,
        edgesStore.getSnapshot
    );
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );

    const {
        data: connectionData,
        isLoading: connectionIsLoading,
        isError: connectionIsError,
        error: connectionError,
    } = useQuery({
        queryKey: ["connection", connectionSearch[0], connectionSearch[1]],
        queryFn: () => fetchConnection(connectionSearch[0]!, connectionSearch[1]!),
        refetchInterval: 5000
    });

    useEffect(() => {
        if(connectionData !== undefined){
            const [edges, delays] = connectionMiddleware(connectionData!, connectionSearch);
            edgesStore.setEdges(edges);
            delayStore.setDelays([...delays])
            console.log("Delays: ")
            console.log(delays)
            console.log("Edges: ")
            console.log(edges)
        }
    }, [connectionData, connectionSearch]);

    if(connectionIsLoading) return <p>Loading connections...</p>
    if(connectionIsError) return <p>{`Error fetching connections: ${connectionError}`}</p>
    if(edges.length === 0) return <p>Brak dostępnych przejazdów</p>

    return (
        <div className="connection-list-container">
            {edges.map((edge, index) => {
                edge.index = index;
                return <ConnectionListItemComponent edge={edge}/>
            })}
        </div>
    );
}

export default ConnectionListPanelComponent;
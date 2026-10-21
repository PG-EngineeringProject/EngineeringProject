import './ConnectionComponent.css';

import ConnectionListItemComponent from "./ConnectionListItemComponent.tsx";
import {useEffect, useSyncExternalStore} from "react";
import {connectionStore} from "../../stores/ConnectionStore.ts";
import {fetchConnection} from "../../utils/Fetch.ts";
import {connectionSearchStore} from "../../stores/ConnectionSearchStore.ts";
import {useQuery} from "@tanstack/react-query";
import type {PlanConnection} from "../../models/connection/PlanConnection.ts";

function ConnectionListPanelComponent() {
    const connection = useSyncExternalStore(
        connectionStore.subscribe,
        connectionStore.getSnapshot
    )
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
        queryFn: () => fetchConnection(connectionSearch[0]!, connectionSearch[1]!)
    });

    useEffect(() => {
        if(connectionData !== undefined){
            connectionStore.setPlanConnection(connectionData as PlanConnection);
        }
    }, [connectionData]);

    if(connectionIsLoading) return <p>Loading connections...</p>
    if(connectionIsError) return <p>connectionError</p>
    if(connection === null) return <p>Brak dostępnych przejazdów</p>
    console.log("Connection list view")
    console.log(connectionData);
    return (
        <div className="connection-list-container">
            {connection.edges.map((edge, index) => {
                return <ConnectionListItemComponent edge={edge} resultIndex={index}/>
            })}
        </div>
    );
}

export default ConnectionListPanelComponent;
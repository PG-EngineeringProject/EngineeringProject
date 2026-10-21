import './ConnectionComponent.css';

import ConnectionListItemComponent from "./ConnectionListItemComponent.tsx";
import {useEffect, useSyncExternalStore} from "react";
import {connectionStore} from "../../stores/ConnectionStore.ts";
import {fetchConnection} from "../../utils/Fetch.ts";
import {connectionSearchStore} from "../../stores/ConnectionSearchStore.ts";
import {useQuery} from "@tanstack/react-query";
import {delayStore} from "../../stores/DelayStore.ts";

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
        queryFn: () => fetchConnection(connectionSearch[0]!, connectionSearch[1]!),
        refetchInterval: 5000
    });

    useEffect(() => {
        if(connectionData !== undefined){
            let filtered = connectionData!.planConnection;
            console.log("SetDelays");
            console.log(connectionData);
            filtered!.edges = filtered!.edges
                .filter((node) => {
                    return node.node.legs.find((leg) => ['TRAM', 'BUS'].includes(leg.mode))
                })
            connectionStore.setPlanConnection(filtered);
            delayStore.setDelays(connectionData!.delays);
        }
    }, [connectionData]);


    if(connectionIsLoading) return <p>Loading connections...</p>
    if(connectionIsError) return <p>connectionError</p>
    if(connection === null) return <p>Brak dostępnych przejazdów</p>
    console.log("Connection list view")
    console.log(connectionData);
    return (
        <div className="connection-list-container">
            {connection.edges.map((edge) => {
                return <ConnectionListItemComponent edge={edge}/>
            })}
        </div>
    );
}

export default ConnectionListPanelComponent;
import '../ConnectionComponent.css';

import ConnectionListItemComponent from "./ConnectionListItemComponent.tsx";
import {useEffect, useSyncExternalStore} from "react";
import {connectionSearchStore} from "../../../stores/ConnectionSearchStore.ts";
import {useQuery} from "@tanstack/react-query";
import type {PlanEdge} from "../../../models/connection/PlanEdge.ts";
import {useViewContext} from "../../../contexts/ViewContext.ts";
import {connectionStore} from "../../../stores/ConnectionStore.ts";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";
import {Views} from "../../../utils/Views.ts";
import {fetchConnection} from "../../../utils/Fetch.ts";
import {delayStore} from "../../../stores/DelayStore.ts";


function compareDepartures(a: PlanEdge, b: PlanEdge) {
    const aDep = new Date(a.node.start).getTime();
    const bDep = new Date(b.node.start).getTime();
    if (aDep === bDep) {
        return 0;
    } else if (aDep < bDep) {
        return -1;
    } else {
        return 1;
    }
}

function ConnectionListPanelComponent() {
    const [, setView] = useViewContext();
    const connection = useSyncExternalStore(
        connectionStore.subscribe,
        connectionStore.getSnapshot
    )

    const selectedMarker = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        selectedMarkerStore.getSnapshot
    );

    const searchedTrip = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot
    );

    useEffect(() => {
        if (searchedTrip[0] == null && searchedTrip[1] == null && selectedMarker == null) {
            setView(Views.MARKERS);
        }else if((searchedTrip[0] == null && searchedTrip[1] == null) && selectedMarker != null){
            setView(Views.ROUTES);
        }
    }, [searchedTrip]);

    const {
        data: connectionData,
        isLoading: connectionIsLoading,
        isError: connectionIsError,
        error: connectionError,
    } = useQuery({
        queryKey: ["connection", searchedTrip[0], searchedTrip[1]],
        queryFn: () => fetchConnection(searchedTrip[0]!, searchedTrip[1]!),
        refetchInterval: 5000
    });

    useEffect(() => {
        if(connectionData !== undefined){
            let filtered = connectionData!.planConnection;
            filtered!.edges = filtered!.edges
                .sort((a,b) => compareDepartures(a,b))
                .filter((node) => {
                    return node.node.legs.find((leg) => ['TRAM', 'BUS', 'BICYCLE'].includes(leg.mode))
                })
            connectionStore.setPlanConnection(filtered);
            delayStore.setDelays([...connectionData!.delays])
        }
    }, [connectionData]);

    if(connectionIsLoading) return <p>Loading connections...</p>
    if(connectionIsError) return <p>connectionError</p>
    if(connection === null) return <p>Brak dostępnych przejazdów</p>

    return (
        <div className="connection-list-container">
            {connection.edges.map((edge, index) => {
                return <ConnectionListItemComponent edge={edge} resultIndex={index}/>
            })}
        </div>
    );
}

export default ConnectionListPanelComponent;
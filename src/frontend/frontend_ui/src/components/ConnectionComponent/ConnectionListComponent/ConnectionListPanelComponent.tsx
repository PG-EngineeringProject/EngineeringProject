import '../ConnectionComponent.css';

import ConnectionListItemComponent from "./ConnectionListItemComponent.tsx";
import {useEffect, useMemo, useState, useSyncExternalStore} from "react";
import {fetchConnection, fetchConnectionPage} from "../../../utils/Fetch.ts";
import {connectionSearchStore} from "../../../stores/ConnectionSearchStore.ts";
import {useQuery} from "@tanstack/react-query";
import {connectionMiddleware, getTimeDiff} from "../../../utils/ConnectionUtils.tsx";
import {edgesStore} from "../../../stores/EdgesStore.ts";
import {useInView} from "react-intersection-observer";
import { pageInfoStore } from '../../../stores/PageInfoStore.ts';

type ConnectionListPanelComponentProps = {
    first: number;
    updateFirst: () => void;
    displaySize: number;
    updateDisplaySize: ()=>void;
}

function ConnectionListPanelComponent({first, updateFirst, displaySize, updateDisplaySize} : ConnectionListPanelComponentProps) {
    const {ref, inView} = useInView();
    const [fetchPage, setFetchPage] = useState<boolean>(false);
    const edges = useSyncExternalStore(
        edgesStore.subscribe,
        edgesStore.getSnapshot
    );
    const connectionSearch = useSyncExternalStore(
        connectionSearchStore.subscribe,
        connectionSearchStore.getSnapshot
    );
    const pageInfo = useSyncExternalStore(
        pageInfoStore.subscribe,
        pageInfoStore.getSnapshot
    );

    const {
        data: connectionData,
        isLoading: connectionIsLoading,
        isError: connectionIsError,
        error: connectionError,
    } = useQuery({
        queryKey: ["connection", connectionSearch[0], connectionSearch[1]],
        queryFn: () => fetchConnection(connectionSearch[0]!, connectionSearch[1]!, first),
        refetchInterval: 20000
    });

    const{
        data: connectionPage,
        isLoading: connectionPageIsLoading,
        error: connectionPageError
    } = useQuery({
        queryKey: ["connectionPage", connectionSearch[0], connectionSearch[1], first],
        queryFn: () => fetchConnection(connectionSearch[0]!, connectionSearch[1]!, first+15),
        enabled: fetchPage
    })

    useEffect(() => {
        if(connectionData !== undefined){
            const [edges, ] = connectionMiddleware(connectionData!, connectionSearch);
            edgesStore.setEdges(edges);
            pageInfoStore.setPageInfo(connectionData!.planConnection!.pageInfo);
        }
    }, [connectionData, connectionSearch]);

    //
    useEffect(() => {
        if(connectionPage !== undefined && fetchPage){
            console.log("Fetching new page");
            const [edges, ] = connectionMiddleware(connectionPage!, connectionSearch);
            edgesStore.setEdges(edges);
            pageInfoStore.setPageInfo(connectionPage!.planConnection.pageInfo)
            updateFirst();
            setFetchPage(false);
        }else if(connectionPageError){
            console.log("Error fetching connection page");
        }
    }, [connectionPage,connectionPageError, connectionSearch, fetchPage, updateFirst]);


    //
    useEffect(()=>{
        if (inView){
            if(displaySize < first){
                console.log("Another 5")
                updateDisplaySize();
            }else{
                console.log("Next 15 must be fetched");
                setFetchPage(true);
            }
        }
    }, [inView, displaySize, updateDisplaySize, first]);


    if(connectionIsLoading) return <p>Loading connections...</p>
    if(connectionIsError) return <p>{`Error fetching connections: ${connectionError}`}</p>
    if(edges.length === 0) return <p>Brak dostępnych przejazdów</p>
    return (
        <div className="connection-list-container">
            {(edges.slice(0, (displaySize))).map((edge, index) => {
                edge.index = index;
                return <ConnectionListItemComponent key={edge.index} edge={edge}/>
            })}
            {connectionPageIsLoading && <div style={{color:"white"}}>Loading...</div>}
            <div style={{color:"#1f1f1f"}} ref={ref}>.</div>
        </div>
    );
}

export default ConnectionListPanelComponent;
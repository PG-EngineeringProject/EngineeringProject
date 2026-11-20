import '../ConnectionComponent.css';

import ConnectionListItemComponent from "./ConnectionListItemComponent.tsx";
import {useEffect, useState, useSyncExternalStore} from "react";
import {fetchConnection, fetchConnectionPage} from "../../../utils/Fetch.ts";
import {useQuery} from "@tanstack/react-query";
import {edgesStore} from "../../../stores/EdgesStore.ts";
import {useInView} from "react-intersection-observer";
import { pageInfoStore } from '../../../stores/PageInfoStore.ts';
import type {PlanEdge} from "../../../models/connection/PlanEdge.ts";
import type {Leg} from "../../../models/connection/Leg.ts";
import {tripLinesStore} from "../../../stores/TripLinesStore.ts";
import {legToTripLine} from "../../../models/line/TripLine.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";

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
    const searchedTrip = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot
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
        queryKey: ["connection", searchedTrip[0], searchedTrip[1]],
        queryFn: () => fetchConnection(searchedTrip[0]!, searchedTrip[1]!),
        // refetchInterval: 20000
    });

    const{
        data: connectionPage,
        isLoading: connectionPageIsLoading,
        error: connectionPageError
    } = useQuery({
        queryKey: ["connectionPage", searchedTrip[0], searchedTrip[1], pageInfo],
        queryFn: () => fetchConnectionPage(searchedTrip[0]!, searchedTrip[1]!, pageInfo),
        enabled: fetchPage
    })

    // Scheduled fetch
    useEffect(() => {
        if(connectionData !== undefined){
            tripLinesStore.clearTrips();
            connectionData?.planConnection.edges.forEach((edge: PlanEdge) => {
                if (edge.node.legs) {
                    edge.node.legs.forEach((leg: Leg) => {
                        tripLinesStore.addTrip(edge.node.id, legToTripLine(leg));
                    })
                }
            })
            edgesStore.setEdges(connectionData!.planConnection.edges);
            pageInfoStore.setPageInfo(connectionData!.planConnection!.pageInfo);
        }
    }, [connectionData, searchedTrip]);

    //InView-triggered fetch
    useEffect(() => {
        if(connectionPage !== undefined && fetchPage){
            connectionPage?.planConnection.edges.forEach((edge: PlanEdge) => {
                if (edge.node.legs) {
                    edge.node.legs.forEach((leg: Leg) => {
                        tripLinesStore.addTrip(edge.node.id, legToTripLine(leg));
                    })
                }
            })
            edgesStore.setEdges([...edges, ...connectionPage!.planConnection.edges]);
            pageInfoStore.setPageInfo(connectionPage!.planConnection.pageInfo)
            updateFirst();
            setFetchPage(false);
        }else if(connectionPageError){
            console.log("Error fetching connection page");
        }
    }, [connectionPage,connectionPageError, searchedTrip, fetchPage, updateFirst, edges]);


    //InView displayed list size update
    useEffect(()=>{
        if (inView){
            if(displaySize < first){
                updateDisplaySize();
            }else{
                setFetchPage(true);
            }
        }
    }, [inView, displaySize, updateDisplaySize, first]);

    if(connectionIsLoading) return <p className="error-message">Ładowanie połączeń...</p>
    if(connectionIsError) return <p className="error-message">Podczas szukania połączeń wystąpił błąd.</p>
    if(edges.length === 0) return <p className="error-message">Brak dostępnych połączeń</p>

    return (
        <div data-testid='connection-list-container' className="connection-list-container">
            {(edges.slice(0, (displaySize))).map((edge) => {
                return <ConnectionListItemComponent key={edge.node.id} edge={edge}/>
            })}
            {connectionPageIsLoading && <div style={{color:"white"}}>Loading...</div>}
            <div style={{color:"#1f1f1f"}} ref={ref}>.</div>
        </div>
    );
}

export default ConnectionListPanelComponent;
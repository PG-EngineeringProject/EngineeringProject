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
import {activeNodeStore} from "../../../stores/ActiveNodeStore.ts";
import {getTimeDiff} from "../../../utils/TimeUtils.ts";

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
    const tripLinesMap = useSyncExternalStore(
        tripLinesStore.subscribe,
        tripLinesStore.getSnapshot
    )
    const {
        data: connectionData,
        isLoading: connectionIsLoading,
        isError: connectionIsError
    } = useQuery({
        queryKey: ["connection", searchedTrip[0], searchedTrip[1]],
        queryFn: () => fetchConnection(searchedTrip[0]!, searchedTrip[1]!),
        refetchInterval: 10000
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
            console.log("Connection interval fetched");
            connectionData?.planConnection.edges.forEach((edge:PlanEdge)=>
                console.log(`${edge.node.legs[0].from.departure!.estimated.time} - ${edge.node.legs[edge.node.legs.length-1].to!.arrival!.estimated.time} -> ${edge.node.id}`));
            //tripLinesStore.clearTrips();
            const filteredEdges = connectionData?.planConnection.edges;
            if(filteredEdges === undefined) return;
           filteredEdges.forEach((edge: PlanEdge) => {
                if (edge.node.legs && !tripLinesMap.has(edge.node.id)) {
                    edge.node.legs.forEach((leg: Leg) => {
                        tripLinesStore.addTrip(edge.node.id, legToTripLine(leg));
                    })
                }
            })
            edgesStore.addEdges(filteredEdges);
            pageInfoStore.setPageInfo(connectionData!.planConnection!.pageInfo);
        }
    }, [connectionData, searchedTrip, tripLinesMap]);

    //InView-triggered fetch
    useEffect(() => {
        if(connectionPage !== undefined && fetchPage){
            connectionPage?.planConnection.edges.forEach((edge: PlanEdge) => {
                if (edge.node.legs && !tripLinesMap.has(edge.node.id)) {
                    edge.node.legs.forEach((leg: Leg) => {
                        tripLinesStore.addTrip(edge.node.id, legToTripLine(leg));
                    })
                }
            })
            edgesStore.addEdges([...edges, ...connectionPage!.planConnection.edges]);
            pageInfoStore.setPageInfo(connectionPage!.planConnection.pageInfo)
            updateFirst();
            //eslint-disable-next-line react-hooks/set-state-in-effect
            setFetchPage(false);
        }else if(connectionPageError){
            //console.log("Error fetching connection page");
        }
    }, [connectionPage,connectionPageError, searchedTrip, fetchPage, updateFirst, edges, tripLinesMap]);


    //InView displayed list size update
    useEffect(()=>{
        if (inView){
            if(displaySize < first){
                updateDisplaySize();
            }else{
                //eslint-disable-next-line react-hooks/set-state-in-effect
                setFetchPage(true);
            }
        }
    }, [inView, displaySize, updateDisplaySize, first]);

    if(connectionIsLoading) return <p data-testid='loading-connections-message' className="error-message">Ładowanie połączeń...</p>
    if(connectionIsError) return <p data-testid='no-connections-message' className="error-message">Podczas szukania połączeń wystąpił błąd.</p>
    if(edges.length === 0) return <p data-testid='no-connections-message' className="error-message">Brak dostępnych połączeń</p>
    // console.log(`Active Node: ${activeNode?.id}`)
    // console.log(`Current connections: ${edges}`)
    // console.log(`TripLinesMap: ${Array.from(tripLinesMap.keys())}`)
    return (
        <div
            data-testid='connection-list-container'
            className="connection-list-container">
            {(edges.slice(0, (displaySize)))
                .sort((a,b) => {
                    const currTime=new Date().toISOString();
                    const depA = getTimeDiff(currTime, a.node.legs[0].from.departure!.estimated.time);
                    const depB = getTimeDiff(currTime, b.node.legs[0].from.departure!.estimated.time);
                    return depA - depB;
                })
                .map((edge) => {
                return <ConnectionListItemComponent key={edge.node.id} edge={edge}/>
            })}
            {connectionPageIsLoading && <div style={{color:"white"}}>Loading...</div>}
            <div style={{color:"#1f1f1f"}} ref={ref}>.</div>
        </div>
    );
}

export default ConnectionListPanelComponent;
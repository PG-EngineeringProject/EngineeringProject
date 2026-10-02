import FilterPanelComponent from "./FilterPanelComponent/FilterPanelComponent.tsx";
import MarkersListComponent from "./MarkersListComponent/MarkersListComponent.tsx";
import "./MarkersListPanelComponent.css";
import type {Stop} from "../../../models/Stop.ts";
import type {BikeStation} from "../../../models/BikeStation.ts";
import {useMemo, useState} from "react";
import {MarkerFilter} from "../../../utils/MarkerFilter.ts";
import type {Route} from "../../../models/Route.ts";
import type {MarkerPlace} from "../../../models/MarkerPlace.ts";

export interface MarkersListPanelComponentProps {
    inputText: string;
    stops: Stop[];
    bikeStations: BikeStation[];
}

function MarkersListPanelComponent({inputText,
                                       stops,
                                       bikeStations,
                                   }: MarkersListPanelComponentProps) {
    const [filter, setFilter] = useState<MarkerFilter>(MarkerFilter.ALL);

    //Sorting markers
    const stopMarkers = useMemo(() => {
       return stops
            .sort((a, b) => a.name.charCodeAt(0) - b.name.charCodeAt(0))
            .sort((a, b) => {
                const numA = a.name.split(" ");
                const numB = b.name.split(" ");
                return Number(numA[numA.length - 1]) - Number(numB[numB.length - 1]);
            });
    }, [stops])

    const bikeStationsMarkers = useMemo(() => {
        console.log("bikes MEMO")
        const sortedBikeStations= bikeStations
            .sort((a, b) => a.name.charCodeAt(0) - b.name.charCodeAt(0))
            .sort((a, b) => {
                const numA = a.name.split(" ");
                const numB = b.name.split(" ");
                return Number(numA[numA.length - 1]) - Number(numB[numB.length - 1]);
            });
        return sortedBikeStations;
    }, [bikeStations])

    //Filtering markers
    const markers = useMemo(() => {
        console.log("Filter memo")
        let result : MarkerPlace[];
        if (filter == MarkerFilter.BIKE) {
            result =  bikeStationsMarkers;
        } else if (filter == MarkerFilter.BUS) {
            result = stopMarkers.filter((stop: Stop) =>
                stop.routes.some((route: Route) => route.mode === "BUS"),
            ) as MarkerPlace[];
        } else if (filter == MarkerFilter.TRAM) {
            result = stopMarkers.filter((stop: Stop) =>
                stop.routes.some((route: Route) => route.mode === "TRAM"),
            ) as MarkerPlace[];
        } else {
            result = [...stopMarkers,
                ...bikeStationsMarkers];
        }
        return result.filter((marker : MarkerPlace) =>
            ((inputText==="") || marker.name.toLowerCase().includes(inputText.toLowerCase()))); //TODO consider removing lowerCase handling for better performance
    }, [filter, inputText, stopMarkers, bikeStationsMarkers]);


    return (
        <div className="user-panel-markers-list">
            <div className="markers-list-item">
                <FilterPanelComponent setFilter={setFilter}/>
            </div>
            <div className="markers-list-item">
                <MarkersListComponent markers={markers}
                />
            </div>
        </div>
    );
}

export default MarkersListPanelComponent;

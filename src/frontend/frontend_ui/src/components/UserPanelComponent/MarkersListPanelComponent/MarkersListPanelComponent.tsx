import FilterPanelComponent from "./FilterPanelComponent/FilterPanelComponent.tsx";
import MarkersListComponent from "./MarkersListComponent/MarkersListComponent.tsx";
import "./MarkersListPanelComponent.css";
import type {Stop} from "../../../models/Stop.ts";
import type {BikeStation} from "../../../models/BikeStation.ts";
import {useEffect, useMemo, useState, useSyncExternalStore} from "react";
import {MarkerFilter} from "../../../utils/MarkerFilter.ts";
import type {Route} from "../../../models/Route.ts";
import type {MarkerPlace} from "../../../models/MarkerPlace.ts";
import {filterStore} from "./FilterPanelComponent/FilterStore.ts";
import {Views} from "../../../utils/Views.ts";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {useViewContext} from "../../../contexts/ViewContext.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";

export interface MarkersListPanelComponentProps {
    inputText: string;
    stops: Stop[];
    bikeStations: BikeStation[];
}

function MarkersListPanelComponent({
                                       inputText,
                                       stops,
                                       bikeStations,
                                   }: MarkersListPanelComponentProps) {

    const [, setView] = useViewContext();

    const filter = useSyncExternalStore(
        filterStore.subscribe,
        filterStore.getSnapshot
    )

    function compareNames(a: string, b: string): number {
        let index = 0;
        while ((a.charCodeAt(index) === b.charCodeAt(index))) index++;
        return a.charCodeAt(index) - b.charCodeAt(index);
    }

    //Sorting markers
    const stopMarkers = useMemo(() => {
        return stops
            .sort((a, b) => compareNames(a.name.toLowerCase(), b.name.toLowerCase()))
    }, [stops])

    const bikeStationsMarkers = useMemo(() => {
        return bikeStations
            .sort((a, b) => compareNames(a.name.toLowerCase(), b.name.toLowerCase()))
    }, [bikeStations])

    //Filtering markers
    const markers = useMemo(() => {
        let result: MarkerPlace[];
        if (filter == MarkerFilter.BIKE) {
            result = bikeStationsMarkers;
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
        return result.filter((marker: MarkerPlace) =>
            ((inputText === "") || marker.name.toLowerCase().includes(inputText.toLowerCase()))); //TODO consider removing lowerCase handling for better performance
    }, [filter, inputText, stopMarkers, bikeStationsMarkers]);

    return (
        <div className="user-panel-markers-list">
            <div className="markers-list-item">
                <FilterPanelComponent/>
            </div>
            <div className="markers-list-item">
                <MarkersListComponent markers={markers}
                />
            </div>
        </div>
    );
}

export default MarkersListPanelComponent;

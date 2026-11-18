import FilterPanelComponent from "./FilterPanelComponent/FilterPanelComponent.tsx";
import MarkersListComponent from "./MarkersListComponent/MarkersListComponent.tsx";
import "./MarkersListPanelComponent.css";
import type {Stop} from "../../../models/Stop.ts";
import {type BikeStation, isBikeStation} from "../../../models/BikeStation.ts";
import {useMemo, useSyncExternalStore} from "react";
import {MarkerFilter} from "../../../utils/MarkerFilter.ts";
import type {Route} from "../../../models/Route.ts";
import type {MarkerPlace} from "../../../models/MarkerPlace.ts";
import {filterStore} from "./FilterPanelComponent/FilterStore.ts";

export interface MarkersListPanelComponentProps {
    inputText: string;
    stops: Stop[];
    bikeStations: BikeStation[];
}

function MarkersListPanelComponent({   inputText,
                                       stops,
                                       bikeStations,
                                   }: MarkersListPanelComponentProps) {

    const filter = useSyncExternalStore(
        filterStore.subscribe,
        filterStore.getSnapshot
    )
    function compareNames(a : string, b : string): number {
        let index = 0;
        while((a.charCodeAt(index) === b.charCodeAt(index))) index++;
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
        const searchText = inputText.toLowerCase();
        return result.filter((marker: MarkerPlace) =>
            inputText === "" ||
            marker.name.toLowerCase().includes(searchText) ||
            (isBikeStation(marker) && Boolean((marker as BikeStation).address?.toLowerCase().includes(searchText))));
    }, [filter, inputText, stopMarkers, bikeStationsMarkers]);

    return (
        <div
            data-testid='markers-list-container'
            className="user-panel-markers-list">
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

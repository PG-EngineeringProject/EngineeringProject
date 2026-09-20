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
    stops: Stop[];
    bikeStations: BikeStation[];
    // switchView: Function;
}

function MarkersListPanelComponent({
                                       stops,
                                       bikeStations,
                                       // switchView,
                                   }: MarkersListPanelComponentProps) {
    const [filter, setFilter] = useState<MarkerFilter>(MarkerFilter.ALL);

    const markers = useMemo(() => {
        if (filter == MarkerFilter.BIKE) {
            return bikeStations;
        } else if (filter == MarkerFilter.BUS) {
            return stops.filter((stop: Stop) =>
                stop.routes.some((route: Route) => route.mode === "BUS"),
            ) as MarkerPlace[];
        } else if (filter == MarkerFilter.TRAM) {
            return stops.filter((stop: Stop) =>
                stop.routes.some((route: Route) => route.mode === "TRAM"),
            ) as MarkerPlace[];
        } else {
            return [...stops.sort((a, b) => a.name.charCodeAt(0) - b.name.charCodeAt(0)),
                ...bikeStations.sort((a, b) => {
                    const numA = a.name.slice(3)
                    const numB = b.name.slice(3)
                    return Number(numA) - Number(numB)
                }).sort((a, b) => a.name.charCodeAt(0) - b.name.charCodeAt(0))];
        }
    }, [bikeStations, filter, stops]);

    return (
        <div className="user-panel-markers-list">
            <div className="markers-list-item">
                <FilterPanelComponent setFilter={setFilter}/>
            </div>
            <div className="markers-list-item">
                <MarkersListComponent markers={markers}
                                      // switchView={switchView}
                />
            </div>
        </div>
    );
}

export default MarkersListPanelComponent;

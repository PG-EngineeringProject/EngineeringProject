import "./FilterPanelComponent.css";
import {MarkerFilter} from "../../../../utils/MarkerFilter.ts";
import {filterStore} from "./FilterStore.ts"
import { useSyncExternalStore } from "react";

function FilterPanelComponent() {
    const filter = useSyncExternalStore(
        filterStore.subscribe,
        filterStore.getSnapshot
    )
    return (
        <div
            className={"user-panel-subcomponent filter-panel"}
        >
            <div className={"buttons-board"}>
                <div>
                    <button
                        data-testid='filter-button-all'
                        className={`filter-button all${filter===MarkerFilter.ALL ? " selected" : ""}`}
                        onClick={() => filterStore.setFilter(MarkerFilter.ALL)}
                    >
                        Wszystkie
                    </button>
                </div>
                <div>
                    <button
                        data-testid='filter-button-bus'
                        className={`filter-button bus${filter===MarkerFilter.BUS ? " selected" : ""}`}
                        onClick={() => filterStore.setFilter(MarkerFilter.BUS)}
                    >
                        Autobus
                    </button>
                </div>
                <div>
                    <button
                        data-testid='filter-button-tram'
                        className={`filter-button tram${filter===MarkerFilter.TRAM ? " selected" : ""}`}
                        onClick={() => filterStore.setFilter(MarkerFilter.TRAM)}
                    >
                        Tramwaj
                    </button>
                </div>
                <div>
                    <button
                        data-testid='filter-button-bike'
                        className={`filter-button bike${filter===MarkerFilter.BIKE ? " selected" : ""}`}
                        onClick={() => filterStore.setFilter(MarkerFilter.BIKE)}
                    >
                        Rower
                    </button>
                </div>
            </div>
        </div>
    );
}

export default FilterPanelComponent;

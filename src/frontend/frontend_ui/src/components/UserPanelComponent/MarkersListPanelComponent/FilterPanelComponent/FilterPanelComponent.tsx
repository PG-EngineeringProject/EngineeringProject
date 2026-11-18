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
            className={"user-panel-subcomponent"}
            style={{
                display: "flex",
                justifyContent: "center",
            }}
        >
            <div className={"buttons-board"}>
                <div>
                    <button
                        data-testid='filter-button-all'
                        style={filter===MarkerFilter.ALL ? { backgroundColor: "#3f3f3f" } : {}}
                        className={"filter-button all"}
                        onClick={() => filterStore.setFilter(MarkerFilter.ALL)}
                    >
                        Wszystkie
                    </button>
                </div>
                <div>
                    <button
                        data-testid='filter-button-bus'
                        style={filter===MarkerFilter.BUS ? { border:"3px solid #1E90FF",transition:"0.1s" } : {}}
                        className={"filter-button bus"}
                        onClick={() => filterStore.setFilter(MarkerFilter.BUS)}
                    >
                        Autobus
                    </button>
                </div>
                <div>
                    <button
                        data-testid='filter-button-tram'
                        style={filter===MarkerFilter.TRAM ? { border:"3px solid #FF0000", transition:"0.1s" } : {}}
                        className={"filter-button tram"}
                        onClick={() => filterStore.setFilter(MarkerFilter.TRAM)}
                    >
                        Tramwaj
                    </button>
                </div>
                <div>
                    <button
                        data-testid='filter-button-bike'
                        style={filter===MarkerFilter.BIKE ? { border: "3px solid #FFA500",transition:"0.1s" } : {}}
                        className={"filter-button bike"}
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

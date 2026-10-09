import "./FilterPanelComponent.css";
import {MarkerFilter} from "../../../../utils/MarkerFilter.ts";
import {filterStore} from "./FilterStore.ts"

function FilterPanelComponent() {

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
                        className={"filter-button all"}
                        onClick={() => filterStore.setFilter(MarkerFilter.ALL)}
                    >
                        Wszystkie
                    </button>
                </div>
                <div>
                    <button
                        className={"filter-button bus"}
                        onClick={() => filterStore.setFilter(MarkerFilter.BUS)}
                    >
                        Autobus
                    </button>
                </div>
                <div>
                    <button
                        className={"filter-button tram"}
                        onClick={() => filterStore.setFilter(MarkerFilter.TRAM)}
                    >
                        Tramwaj
                    </button>
                </div>
                <div>
                    <button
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

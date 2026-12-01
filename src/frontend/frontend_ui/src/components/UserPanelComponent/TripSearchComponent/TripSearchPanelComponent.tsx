import {ArrowDownUp, Search, Circle} from "lucide-react";
import {type SetStateAction, useEffect, useState, useSyncExternalStore} from "react";
import {MarkerAction} from "../../../utils/MarkerAction.ts";
import {Views} from "../../../utils/Views.ts";
import {useViewContext} from "../../../contexts/ViewContext.ts";
import {MarkerFilter} from "../../../utils/MarkerFilter.ts";
import {filterStore} from "../MarkersListPanelComponent/FilterPanelComponent/FilterStore.ts";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";
import {tripLinesStore} from "../../../stores/TripLinesStore.ts";
import {activeTripStore} from "../../../stores/ActiveTripStore.ts";
import {tripStopsStore} from "../../../stores/TripStopsStore.ts";
import {activeTripSearchInputBarStore} from "../../../stores/ActiveTripSearchInputBarStore.ts";
import "./TripSearchPanelComponent.css";
import "../UserPanelComponent.css";
import {edgesStore} from "../../../stores/EdgesStore.ts";
import {pageInfoStore} from "../../../stores/PageInfoStore.ts";

function TripSearchPanelComponent({setInputText}: { setInputText: React.Dispatch<SetStateAction<string>> }) {

    const [startInput, setStartInput] = useState<string>("");
    const [destinationInput, setDestinationInput] = useState<string>("");

    const activeElement = useSyncExternalStore(
        activeTripSearchInputBarStore.subscribe,
        activeTripSearchInputBarStore.getSnapshot
    );
    const selectedMarker = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        selectedMarkerStore.getSnapshot
    );
    const [view, setView] = useViewContext();

    const searchedTrip = useSyncExternalStore(
        searchedTripStore.subscribe,
        searchedTripStore.getSnapshot
    )

    if (searchedTrip[0] == null && activeElement !== MarkerAction.START && startInput !== "") {
        setStartInput("");
    }

    if (searchedTrip[1] == null && activeElement !== MarkerAction.DESTINATION && destinationInput !== "") {
        setDestinationInput("");
    }

    const handleInputBlur = (element: MarkerAction) => {
        if (element == MarkerAction.START && searchedTrip[0] == null) {
            setStartInput("");
        }
        if (element == MarkerAction.DESTINATION && searchedTrip[1] == null) {
            setDestinationInput("");
        }
    };

    useEffect(() => {
        if (selectedMarker !== null) {
            if (view == Views.MARKERS) { //if the marker was selected
                switch (activeElement) {
                    case MarkerAction.START:
                        setStartInput(selectedMarker.name);
                        searchedTripStore.setTripSource(selectedMarker);
                        selectedMarkerStore.setSelectedMarker(null);
                        if (destinationInput == "") {
                            activeTripSearchInputBarStore.setActiveInputBar(MarkerAction.DESTINATION);
                        }
                        break;
                    case MarkerAction.DESTINATION:
                        setDestinationInput(selectedMarker.name);

                        searchedTripStore.setTripDestination(selectedMarker);
                        selectedMarkerStore.setSelectedMarker(null);
                        if (startInput == "") {
                            activeTripSearchInputBarStore.setActiveInputBar(MarkerAction.START);
                        }
                        break;
                    default:

                        setView(Views.ROUTES);
                        break;
                }
            } else {
                setView(Views.MARKERS);
                switch (activeElement) {
                    case MarkerAction.START:
                        setStartInput(selectedMarker.name)
                        setInputText(selectedMarker.name);

                        searchedTripStore.setTripSource(selectedMarker);
                        selectedMarkerStore.setSelectedMarker(null);
                        break;
                    case MarkerAction.DESTINATION:
                        setDestinationInput(selectedMarker.name)
                        setInputText(selectedMarker.name);

                        searchedTripStore.setTripDestination(selectedMarker);
                        selectedMarkerStore.setSelectedMarker(null);
                        break;
                    default:
                        setView(Views.ROUTES);
                        break;
                }
            }
        }
    }, [selectedMarker, activeElement, setView, setInputText, view, destinationInput, startInput]);

    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
        setView(Views.MARKERS);
        selectedMarkerStore.setSelectedMarker(null);
        tripLinesStore.clearTrips();
        activeTripStore.clearActiveTrip();
        tripStopsStore.clearStops();
        switch (e.target.id) {
            case MarkerAction.START:
                setStartInput(e.target.value);
                if (activeElement === MarkerAction.START) {
                    setInputText(e.target.value);
                    if (searchedTrip != null) {
                        searchedTripStore.setTripSource(null);
                    }
                }
                break;
            case MarkerAction.DESTINATION:
                setDestinationInput(e.target.value);
                if (activeElement === MarkerAction.DESTINATION) {
                    setInputText(e.target.value);
                    if (searchedTrip != null) {
                        searchedTripStore.setTripDestination(null);
                    }
                }
                break;
            default:
                break;
        }
    }

    function onClickActiveElementReset(e: any) {
        if (e.target.id !== MarkerAction.START && e.target.id !== MarkerAction.DESTINATION && e.target.className !== "marker-list-item" && e.target.className !== "marker-title") {
            activeTripSearchInputBarStore.clearActiveInputBar()
            setInputText("");
        }
    }

    function handleSearchClick() {
        searchConnections(searchedTrip[0], searchedTrip[1]);
    }

    function clearConnectionResults() {
        selectedMarkerStore.setSelectedMarker(null);
        edgesStore.clearEdges();
        pageInfoStore.setPageInfo(null);
        tripLinesStore.clearTrips();
        activeTripStore.clearActiveTrip();
        tripStopsStore.clearStops();
    }

    function searchConnections(source: typeof searchedTrip[0], destination: typeof searchedTrip[1]) {
        if (source != null && destination != null) {
            clearConnectionResults();
            setView(Views.CONNECTION);
        }
    }

    function handleChangeClick() {
        if (searchedTrip[0] != null || searchedTrip[1] != null) {
            const oldStartInput = startInput;
            const newSource = searchedTrip[1];
            const newDestination = searchedTrip[0];
            setStartInput(destinationInput);
            setDestinationInput(oldStartInput);

            if (newSource != null && newDestination != null) {
                clearConnectionResults();
            }

            searchedTripStore.setTrip(newSource, newDestination);

            if (newSource != null && newDestination != null) {
                setView(Views.CONNECTION);
            } else {
                tripLinesStore.clearTrips();
                setView(Views.MARKERS);
            }
        }
    }

    return (
        <>
            <div className="user-panel-search-container"
                 onClick={((e) => onClickActiveElementReset(e))}
            >
                <div className="user-panel-search-fields">
                    <div className={`user-panel-search-bar${activeElement === MarkerAction.START ? " user-panel-search-bar-active" : ""}`}>
                        <div className="search-circle-icon">
                            <Circle color="#459822" fill="#459822" size="16px"/>
                        </div>
                        <input
                            data-testid='start-search-input'
                            id="start"
                            className="search-bar-input"
                            value={startInput !== "" ? startInput : ""}
                            placeholder="Przystanek startowy..."
                            onBlur={() => handleInputBlur(MarkerAction.START)}
                            onChange={(e) => handleInputChange(e)}
                            onClick={() => {
                                setInputText(startInput);
                                setView(Views.MARKERS);
                                filterStore.setFilter(MarkerFilter.ALL)
                                activeTripSearchInputBarStore.setActiveInputBar(MarkerAction.START);
                                edgesStore.clearEdges();
                                activeTripStore.clearActiveTrip();
                                setInputText(startInput)
                            }
                            }
                        />
                    </div>

                    <div className={`user-panel-search-bar${activeElement === MarkerAction.DESTINATION ? " user-panel-search-bar-active" : ""}`}>
                        <div className="search-circle-icon">
                            <Circle color="#c81717" fill="#c81717" size="16px"/>
                        </div>
                        <input
                            data-testid='destination-search-input'
                            id="destination"
                            ref={(input) => {
                                if (activeElement === input?.id) input?.focus()
                            }}
                            className="search-bar-input"
                            value={destinationInput !== "" ? destinationInput : ""}
                            placeholder="Przystanek końcowy..."
                            onBlur={() => handleInputBlur(MarkerAction.DESTINATION)}
                            onChange={(e) => handleInputChange(e)}
                            onClick={() => {
                                activeTripSearchInputBarStore.setActiveInputBar(MarkerAction.DESTINATION);
                                setInputText(destinationInput);
                            }}
                        />
                    </div>
                </div>


                <div className="trip-search-action">
                    <button
                        data-testid='swap-order-button'
                        className="button"
                        onClick={handleChangeClick}>
                        <ArrowDownUp size={16}/>
                    </button>
                </div>
                <div>
                    <button
                        data-testid='search-button'
                        className="button"
                        onClick={handleSearchClick}>
                        <Search size={16}/>
                    </button>
                </div>
            </div>
        </>
    );
}

export default TripSearchPanelComponent;

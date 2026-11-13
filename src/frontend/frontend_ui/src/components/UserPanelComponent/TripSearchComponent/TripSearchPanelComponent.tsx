import {ArrowDownUp, Search} from "lucide-react";
import {type SetStateAction, useEffect, useState, useSyncExternalStore} from "react";
import {MarkerAction} from "../../../utils/MarkerAction.ts";
import {Views} from "../../../utils/Views.ts";
import {useViewContext} from "../../../contexts/ViewContext.ts";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {connectionStore} from "../../../stores/ConnectionStore.ts";
import {fetchConnection} from "../../../utils/Fetch.ts";
import type {PlanEdge} from "../../../models/connection/PlanEdge.ts";
import {searchedTripStore} from "../../../stores/SearchedTripStore.ts";
import type {Leg} from "../../../models/connection/Leg.ts";
import {tripLinesStore} from "../../../stores/TripLinesStore.ts";
import {legToTripLine} from "../../../models/line/TripLine.ts";
import {activeTripStore} from "../../../stores/ActiveTripStore.ts";
import {tripStopsStore} from "../../../stores/TripStopsStore.ts";
import {activeTripSearchInputBarStore} from "../../../stores/ActiveTripSearchInputBarStore.ts";
import "./TripSearchPanelComponent.css";
import "../UserPanelComponent.css";
import {filterStore} from "../MarkersListPanelComponent/FilterPanelComponent/FilterStore.ts";
import {MarkerFilter} from "../../../utils/MarkerFilter.ts";

export interface TripSearchPanelComponentProps {
    startInput: string;
    destinationInput: string;
    activeElement: string;
    setActiveElement: React.Dispatch<SetStateAction<MarkerAction | "">>;
    setStartInput: React.Dispatch<SetStateAction<string>>
    setDestinationInput: React.Dispatch<SetStateAction<string>>
}

function TripSearchPanelComponent({setInputText}: { setInputText: React.Dispatch<SetStateAction<string>> }) {

    const [startInput, setStartInput] = useState<string>("");
    const [destinationInput, setDestinationInput] = useState<string>("");
    // const [activeElement, setActiveElement] = useState<MarkerAction>(MarkerAction.NONE);
    const activeElement = useSyncExternalStore(
        activeTripSearchInputBarStore.subscribe,
        activeTripSearchInputBarStore.getSnapshot
    );
    const selectedMarker = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        selectedMarkerStore.getSnapshot
    );
    const connection = useSyncExternalStore(
        connectionStore.subscribe,
        connectionStore.getSnapshot
    );

    const [view, setView] = useViewContext();

    //const [trip, setTrip] = useState<[MarkerPlace|null, MarkerPlace|null]>([null, null])
    // const [trip, setTrip] = useTripContext();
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
                        // console.log("SETTING ROUTES VIEW")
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
                        // console.log("SETTING ROUTES VIEW")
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
            // console.log("ActiveElement reset")
            // setActiveElement(MarkerAction.NONE);
            activeTripSearchInputBarStore.clearActiveInputBar()
            setInputText("");
        }
    }

    function handleSearchClick() {
        if (searchedTrip[0] != null && searchedTrip[1] != null) {
            selectedMarkerStore.setSelectedMarker(null);
            tripLinesStore.clearTrips();
            fetchConnection(searchedTrip[0], searchedTrip[1])
                .then((result) => {
                    result?.planConnection.edges.forEach((edge: PlanEdge) => {
                        if (edge.node.legs) {
                            edge.node.legs.forEach((leg: Leg) => {
                                tripLinesStore.addTrip(edge.node.id, legToTripLine(leg));
                            })
                        }
                    })
                });
            setView(Views.CONNECTION);
        }
    }

    function handleChangeClick() {
        if (searchedTrip[0] != null || searchedTrip[1] != null) {
            const oldStartInput = startInput;
            setStartInput(destinationInput);
            setDestinationInput(oldStartInput);
            searchedTripStore.setTrip(searchedTrip[1], searchedTrip[0]);
            tripLinesStore.clearTrips();
            setView(Views.MARKERS);
        }
    }

    return (
        <>
            <div className="user-panel-search-container"
                 onClick={((e) => onClickActiveElementReset(e))}
            >
                <div className="user-panel-search-fields">
                    <div className="user-panel-search-bar"
                         style={activeElement === MarkerAction.START ? {
                             border: "2px solid #767676",
                             transition: "0.5s"
                         } : {}}
                    >
                        <div id={"source-ellipse-icon"} className={"ellipse"}/>
                        <input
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
                                // setActiveElement(MarkerAction.START); //TODO USED BY RYSIEK
                                activeTripSearchInputBarStore.setActiveInputBar(MarkerAction.START);
                                setInputText(startInput)
                            }
                            }
                        />
                    </div>

                    <div className="user-panel-search-bar"
                         style={activeElement === MarkerAction.DESTINATION ? {
                             border: "2px solid #767676",
                             transition: "0.5s"
                         } : {}}
                    >
                        <div id={"destination-ellipse-icon"} className={"ellipse"}/>
                        <input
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
                                // setActiveElement(MarkerAction.DESTINATION);
                                activeTripSearchInputBarStore.setActiveInputBar(MarkerAction.DESTINATION);
                                setInputText(destinationInput);
                                // setView(Views.MARKERS); //TODO Used by rysiek
                                // filterStore.setFilter(MarkerFilter.ALL);
                            }}
                        />
                    </div>
                </div>


                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}>
                    <button
                        className={"button"}
                        onClick={handleChangeClick}>
                        <ArrowDownUp/>
                    </button>
                </div>
                <div>
                    <button
                        className="button"
                        onClick={handleSearchClick}>
                        <Search/>
                    </button>
                </div>
            </div>
        </>
    );
}

export default TripSearchPanelComponent;

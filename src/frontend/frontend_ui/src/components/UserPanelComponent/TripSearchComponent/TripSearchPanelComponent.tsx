import "./TripSearchPanelComponent.css";
import {ArrowDownUp} from "lucide-react";
import {type SetStateAction, useEffect, useState, useSyncExternalStore} from "react";
import {MarkerAction} from "../../../utils/MarkerAction.ts";
import {Views} from "../../../utils/Views.ts";
import {useViewContext} from "../../../contexts/ViewContext.ts";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {useTripContext} from "../../../contexts/TripContext.ts";
import type {MarkerPlace} from "../../../models/MarkerPlace.ts";
import axios from "axios";
import type { PlanConnection } from "../../../models/connection/PlanConnection.ts";
import {connectionStore} from "../../../stores/ConnectionStore.ts";

export interface TripSearchPanelComponentProps {
    startInput: string;
    destinationInput: string;
    activeElement: string;
    setActiveElement: React.Dispatch<SetStateAction<MarkerAction | "">>;
    setStartInput: React.Dispatch<SetStateAction<string>>
    setDestinationInput: React.Dispatch<SetStateAction<string>>
}

async function getConnection(origin : MarkerPlace, destination : MarkerPlace) : Promise<PlanConnection | null>{
    const response = await axios.get<PlanConnection>(
        `http://localhost:8080/api/plans?earliestDeparture=${new Date().toISOString()}&originLon=${origin.lon}&originLat=${origin.lat}&destinationLon=${destination.lon}&destinationLat=${destination.lat}`,
    )
    if(response.status !== 200){
        throw new Error("Error during connection establishing");
    }
    return response.data as PlanConnection;
}

function TripSearchPanelComponent({setInputText} : {setInputText : React.Dispatch<SetStateAction<string>>}) {

    const [startInput, setStartInput] = useState<string>("");
    const [destinationInput, setDestinationInput] = useState<string>("");
    const [activeElement, setActiveElement] = useState<MarkerAction>(MarkerAction.NONE);
    const selectedMarker = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        selectedMarkerStore.getSnapshot
    );
    const connection = useSyncExternalStore(
        connectionStore.subscribe,
        connectionStore.getSnapshot
    );

    const [, setView] = useViewContext();
    //const [trip, setTrip] = useState<[MarkerPlace|null, MarkerPlace|null]>([null, null])
    const [trip, setTrip] = useTripContext();

    useEffect(() => {
        if (trip[0] != null && trip[1] != null){ //
            getConnection(trip[0], trip[1])
                .then((result) => {
                    console.log(result);
                    connectionStore.setPlanConnection(result);
                });
        }
    }, [trip])

    useEffect(() => {
        if(selectedMarker !== null){ //if the marker was selected
            switch(activeElement){
                case MarkerAction.START:
                    setStartInput(selectedMarker.name)
                    setTrip((prev) => [selectedMarker, prev[1]])
                    selectedMarkerStore.setSelectedMarker(null);
                    setActiveElement(MarkerAction.DESTINATION)
                    setInputText("");
                    break;
                case MarkerAction.DESTINATION:
                    setDestinationInput(selectedMarker.name)
                    setTrip((prev) => [prev[0], selectedMarker])
                    selectedMarkerStore.setSelectedMarker(null);
                    setInputText("");
                    break;
                default:
                    // console.log("SETTING ROUTES VIEW")
                    setView(Views.ROUTES);
                    break;
            }
        }
    }, [selectedMarker, activeElement, setView, setTrip, setInputText]);

    function handleInputChange(e : React.ChangeEvent<HTMLInputElement>) {
        switch (e.target.id) {
            case MarkerAction.START:
                setStartInput(e.target.value);
                if (activeElement === MarkerAction.START) {
                    setInputText(e.target.value);
                }
                break;
            case MarkerAction.DESTINATION:
                setDestinationInput(e.target.value);
                if (activeElement === MarkerAction.DESTINATION) {
                    setInputText(e.target.value);
                }
                break;
            default:
                break;
        }
    }

    function onClickActiveElementReset(e : any){
        if(e.target.id !== MarkerAction.START && e.target.id !== MarkerAction.DESTINATION && e.target.className !== "marker-list-item" && e.target.className !== "marker-title"){
            // console.log("ActiveElement reset")
            setActiveElement(MarkerAction.NONE)
            setInputText("");
        }
    }


    console.log("Current PlanConnection:" + connection);
    return (
        <>
            <div className="user-panel-search-container"
                onClick = {((e)=>onClickActiveElementReset(e))}
            >
                <div
                    style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <div className="user-panel-search-bar"
                         style={activeElement === MarkerAction.START ? {border:"2px solid #767676", transition: "0.5s"} : {}}
                    >
                        <div id={"source-ellipse-icon"} className={"ellipse"}/>
                        <input
                            id="start"
                            className="search-bar-input"
                            value={startInput !== "" ? startInput : ""}
                            placeholder="Przystanek startowy..."
                            onChange={(e) => handleInputChange(e)}
                            onClick={() => {
                                setActiveElement(MarkerAction.START)
                                setInputText(startInput)
                            }
                        }
                        />
                    </div>

                    <div className="user-panel-search-bar"
                         style={activeElement === MarkerAction.DESTINATION ? {border:"2px solid #767676", transition: "0.5s"} : {}}
                    >
                        <div id={"destination-ellipse-icon"} className={"ellipse"}/>
                        <input
                            id="destination"
                            ref={(input) =>{
                                if (activeElement === input?.id) input?.focus()
                            }}
                            className="search-bar-input"
                            value={destinationInput !== "" ? destinationInput : ""}
                            placeholder="Przystanek końcowy..."
                            onChange={(e) => handleInputChange(e)}
                            onClick={() => {
                                setActiveElement(MarkerAction.DESTINATION)
                                setInputText(destinationInput);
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
                    <button className={"button"}>
                        <ArrowDownUp/>
                    </button>
                </div>
            </div>
        </>
    );
}

export default TripSearchPanelComponent;

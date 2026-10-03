import TripSearchPanelComponent from "./TripSearchComponent/TripSearchPanelComponent.tsx";
import "./UserPanelComponent.css";
import AppHeader from "./HeaderComponent/AppHeader.tsx";
import MarkersListPanelComponent from "./MarkersListPanelComponent/MarkersListPanelComponent.tsx";
import type {Stop} from "../../models/Stop.ts";
import type {BikeStation} from "../../models/BikeStation.ts";
import {Views} from "../../utils/Views.ts";
import {MarkerAction} from '../../utils/MarkerAction.ts'
import {useMemo, useState} from "react";
import RoutesListPanelComponent from "../RoutesComponent/RoutesListPanelComponent.tsx";
import {ViewContext} from "../../contexts/ViewContext.ts";
import type {MarkerPlace} from "../../models/MarkerPlace.ts";
import {useSelectedMarkerPlaceContext} from "../../contexts/SelectedMarkerPlaceContext.ts";


export interface UserPanelComponentProps {
    isMobile: boolean;
    showPanel: any;
    stops: Stop[];
    bikeStations: BikeStation[];
}

function UserPanelComponent({
                                isMobile,
                                showPanel,
                                stops,
                                bikeStations,
                            }: UserPanelComponentProps) {
    const [view, setView] = useState<Views>(Views.MARKERS);
    const [trip, setTrip] = useState<[string,string]>(["",""]); //For future map logic
    const [, setSelectedMarker] = useSelectedMarkerPlaceContext();
    const [startInput, setStartInput] = useState<string>("");
    const [destinationInput, setDestinationInput] = useState<string>("");
    const [activeElement, setActiveElement] = useState<MarkerAction>(MarkerAction.NONE);

    const inputText = useMemo(() => { //Used for MarkerListFiltering
        switch (activeElement) {
            case MarkerAction.START:
                return startInput;
            case MarkerAction.DESTINATION:
                return destinationInput;
            default:
                return "";
        }
    }, [startInput, destinationInput, activeElement]);

    function renderView(){
        switch (view) {
            case Views.ROUTES:
                return (
                    <RoutesListPanelComponent/>
                );
            default:
                return (
                    <MarkersListPanelComponent
                        inputText={inputText}
                        stops={stops}
                        bikeStations={bikeStations}
                        handleMarkerOnClick={handleMarkerOnClick}
                    />
                );
        }
    }
    function handleMarkerOnClick(marker : MarkerPlace){ //triggered when Marker is selected
        setSelectedMarker(marker);
        switch(activeElement){
            case MarkerAction.START:
                //Set Start value to selectedMarker
                if(startInput.length !== 0){
                    setStartInput(marker.name)
                    setTrip(prev => [marker.name, prev[1]]);
                    setActiveElement(MarkerAction.DESTINATION)
                }else{
                    setActiveElement(MarkerAction.NONE)
                }
                break;
            case MarkerAction.DESTINATION:
                if(destinationInput.length !== 0){
                    setDestinationInput(marker.name);
                    setTrip(prev => [prev[0], marker.name]);
                }
                setActiveElement(MarkerAction.NONE)
                break;
            default:
                setView(Views.ROUTES);
                break;
        }
    }

    function onClickHandle(e : any){
        console.log(e)
        if(e.target.id !== MarkerAction.START && e.target.id !== MarkerAction.DESTINATION && e.target.className !== "marker-list-item" && e.target.className !== "marker-title"){
            console.log("ActiveElement reset")
            setActiveElement(MarkerAction.NONE)
        }
    }

    return (
        <div
            onClick = {(e) => onClickHandle(e)}
        >
            <ViewContext.Provider value={{view, setView}}>
                <div className="user-panel">
                    <div className="user-panel-item">
                        <AppHeader show={true}/>
                    </div>
                    <div className="user-panel-item">
                        <TripSearchPanelComponent
                            startInput={startInput}
                            destinationInput={destinationInput}
                            activeElement={activeElement}
                            setStartInput={setStartInput}
                            setDestinationInput={setDestinationInput}
                            setActiveElement={setActiveElement}
                        />
                    </div>
                    <div className="user-panel-item">{renderView()}
                    </div>
                    <div
                        style={!isMobile ? {display: "none"} : {}}
                        onClick={() => showPanel(false)}
                        className="user-panel-item panel-deactivation"
                    >
                        Show Map
                    </div>
                </div>
            </ViewContext.Provider>
        </div>
    );
}

export default UserPanelComponent;

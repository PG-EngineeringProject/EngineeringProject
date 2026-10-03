import "./TripSearchPanelComponent.css";
import {ArrowDownUp} from "lucide-react";
import {type SetStateAction} from "react";
import {MarkerAction} from "../../../utils/MarkerAction.ts";

export interface TripSearchPanelComponentProps {
    startInput: string;
    destinationInput: string;
    activeElement: string;
    setActiveElement: React.Dispatch<SetStateAction<MarkerAction | "">>;
    setStartInput: React.Dispatch<SetStateAction<string>>
    setDestinationInput: React.Dispatch<SetStateAction<string>>
};

function TripSearchPanelComponent({startInput, destinationInput, activeElement, setActiveElement, setStartInput, setDestinationInput} : TripSearchPanelComponentProps) {

    function handleInputChange(e : React.ChangeEvent<HTMLInputElement>) {
        switch (e.target.id) {
            case MarkerAction.START:
                setActiveElement(MarkerAction.START);
                setStartInput(e.target.value);
                break;
            case MarkerAction.DESTINATION:
                setActiveElement(MarkerAction.DESTINATION);
                setDestinationInput(e.target.value);
                break;
            default:
                setActiveElement(MarkerAction.NONE);
                break;
        }
    }
    //If there is an "focus", gather the inputText
    //While the handleMarkerOnClick is triggered, the focus is no longer on the bar so set the MarkerValue as the bar value
    //If none of the marker is selected then -> placeholder
    console.log("ActiveElement: "+activeElement);
    return (
        <>
            <div className="user-panel-search-container">
                <div
                    style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <div className="user-panel-search-bar"
                         style={activeElement === MarkerAction.START ? {border:"2px solid #767676"} : {}}
                    >
                        <div id={"source-ellipse-icon"} className={"ellipse"}/>
                        <input
                            id="start"
                            value={(startInput !== "" ? startInput : "")}
                            className="search-bar-input"
                            placeholder="Przystanek startowy..."
                            onChange={(e) => handleInputChange(e)}
                            onClick={() => setActiveElement(MarkerAction.START)}
                        />
                    </div>

                    <div className="user-panel-search-bar"
                         style={activeElement === MarkerAction.DESTINATION ? {border:"2px solid #767676"} : {}}
                    >
                        <div id={"destination-ellipse-icon"} className={"ellipse"}/>
                        <input
                            id="destination"
                            ref={(input) =>{
                                if (activeElement === input?.id) input?.focus()
                            }}
                            value={(destinationInput !== "" ? destinationInput : "")}
                            className="search-bar-input"
                            placeholder="Przystanek końcowy..."
                            onChange={(e) => handleInputChange(e)}
                            onClick={() => setActiveElement(MarkerAction.DESTINATION)}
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

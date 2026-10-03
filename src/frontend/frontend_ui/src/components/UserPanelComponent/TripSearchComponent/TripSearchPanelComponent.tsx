import "./TripSearchPanelComponent.css";
import {ArrowDownUp} from "lucide-react";
import {type SetStateAction, useEffect, useRef} from "react";

export interface TripSearchPanelComponentProps {
    startInput: string;
    destinationInput: string;
    activeElement: string;
    setActiveElement: React.Dispatch<SetStateAction<string>>;
    setStartInput: React.Dispatch<SetStateAction<string>>
    setDestinationInput: React.Dispatch<SetStateAction<string>>
};

function TripSearchPanelComponent({startInput, destinationInput, activeElement, setActiveElement, setStartInput, setDestinationInput} : TripSearchPanelComponentProps) {

    function handleInputChange(e : React.ChangeEvent<HTMLInputElement>) {
        switch (e.target.id) {
            case "start":
                setActiveElement("start");
                setStartInput(e.target.value);
                break;
            case "destination":
                setActiveElement("destination");
                setDestinationInput(e.target.value);
                break;
            default:
                setActiveElement("");
                break;
        }
    }
    //If there is an "focus", gather the inputText
    //While the handleMarkerOnClick is triggered, the focus is no longer on the bar so set the MarkerValue as the bar value
    //If none of the marker is selected then -> placeholder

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
                    <div className="user-panel-search-bar">
                        <div id={"source-ellipse-icon"} className={"ellipse"}/>
                        <input
                            id="start"
                            value={(startInput !== "" ? startInput : "")}
                            className="search-bar-input"
                            placeholder="Przystanek startowy..."
                            onChange={(e) => handleInputChange(e)}
                        />
                    </div>

                    <div className="user-panel-search-bar">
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

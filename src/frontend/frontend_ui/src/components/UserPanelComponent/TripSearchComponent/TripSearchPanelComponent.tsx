import "./TripSearchPanelComponent.css";
import {ArrowDownUp} from "lucide-react";
import {useState} from "react";

function TripSearchPanelComponent({setInputText} : {setInputText :  React.Dispatch<React.SetStateAction<string>>}) {

    function handleInputChange(e : React.ChangeEvent<HTMLInputElement>) {
        console.log(e.target.value);
        setInputText(e.target.value);
    }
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
                            className="search-bar-input"
                            placeholder="Przystanek startowy..."
                            onChange={(e) => handleInputChange(e)}
                        />
                    </div>

                    <div className="user-panel-search-bar">
                        <div id={"destination-ellipse-icon"} className={"ellipse"}/>
                        <input
                            className="search-bar-input"
                            placeholder="Przystanek końcowy..."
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

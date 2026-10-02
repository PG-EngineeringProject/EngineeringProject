import "./TripSearchPanelComponent.css";
import {ArrowDownUp} from "lucide-react";

function TripSearchPanelComponent({setInputText, chooseClickAction} : {setInputText :  React.Dispatch<React.SetStateAction<string>>, chooseClickAction : Function}) {

    function handleInputChange(e : React.ChangeEvent<HTMLInputElement>) {
        console.log(e.target.value);
        setInputText(e.target.value);
    }

    function onSubmit(e : React.SubmitEvent<HTMLInputElement>) {
        console.log("Submit! "+e.target.value);
    }

    function handleOnClick(e) {
        chooseClickAction(e.target.id);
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
                            id="start"
                            className="search-bar-input"
                            placeholder="Przystanek startowy..."
                            onClick={e => handleOnClick(e)}
                            onChange={(e) => handleInputChange(e)}
                            onSubmit={(e) => onSubmit(e)}
                        />
                    </div>

                    <div className="user-panel-search-bar">
                        <div id={"destination-ellipse-icon"} className={"ellipse"}/>
                        <input
                            id="destination"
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

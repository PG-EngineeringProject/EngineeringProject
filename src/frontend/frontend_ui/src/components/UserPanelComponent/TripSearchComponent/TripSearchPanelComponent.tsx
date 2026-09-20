import "./TripSearchPanelComponent.css";
import {ArrowDownUp} from "lucide-react";

function TripSearchPanelComponent() {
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

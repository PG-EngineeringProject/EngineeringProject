import './TripSearchPanelComponent.css'

function TripSearchPanelComponent() {
    return (
        <>
            <div className="user-panel-subcomponent"
                 style={{
                     display: "flex",
                     alignItems: "center",
                     flexDirection: "row",
                     justifyContent: "space-between",
                 }}>
                <div style={{
                    width: "85%",
                    display: "flex",
                    flexDirection: "column"
                }}>

                    <div className="user-panel-search-bar">
                        <div id={"source-ellipse-icon"} className={"ellipse"}/>
                        <div style={{float: "left"}}>
                            <input className="search-bar-input" placeholder="Przystanek startowy..."/>
                        </div>
                    </div>

                    <div className="user-panel-search-bar">
                        <div id={"destination-ellipse-icon"} className={"ellipse"}/>
                        <div style={{float: "left"}}>
                            <input className="search-bar-input" placeholder="Przystanek końcowy..."/>
                        </div>
                    </div>
                </div>

                <div style={{
                    width: "15%",
                }} >
                    <button className={"button"}>⇅</button>
                </div>
            </div>
        </>
    );
}

export default TripSearchPanelComponent;
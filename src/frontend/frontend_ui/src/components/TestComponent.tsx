import AppHeader from "../components/UserPanelComponent/AppHeader.tsx";
import TripSearchPanelComponent from "../components/UserPanelComponent/TripSearchPanelComponent.tsx";
import MarkersListPanelComponent from "./UserPanelComponent/MarkersListPanelComponent.tsx";
import "./TestComponent.css";

import {useState} from "react";

function TestComponent() {
    const [show, setShow] = useState(false);
    return (
        <>
            <div
                className="parent"
                style={
                    show
                        ? {
                            transition: "1s",
                            height: "100dvh",
                        }
                        : {}
                }
            >
                <AppHeader show={show}/>
                <div className="search-panel-container">
                    <TripSearchPanelComponent show={show}/>
                </div>
                <MarkersListPanelComponent show={show}/>
                <div className="dash" onClick={() => setShow(!show)}>
                    -----
                </div>
            </div>
        </>
    );
}

export default TestComponent;

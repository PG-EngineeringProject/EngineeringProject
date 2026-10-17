import {Views} from "../../utils/Views.ts";
import {selectedMarkerStore} from "../../stores/SelectedMarkerStore.ts";
import {useViewContext} from "../../contexts/ViewContext.ts";
import './ConnectionComponent.css';
import {ArrowLeft, BusFront, ChevronsRightIcon, FootprintsIcon, TramFront} from "lucide-react";
import {tripLinesStore} from "../../stores/TripLinesStore.ts";

function ConnectionComponent(){
    const [, setView] = useViewContext();
    return (
        <>
            <div className="connection-container">
                <div className="connection-container-item connection-return">
                    <ArrowLeft size={"1em"} color={"#a7a7a7"} onClick={() => {
                        setView(Views.MARKERS);
                        selectedMarkerStore.setSelectedMarker(null);
                        tripLinesStore.clearTrips();
                    }
                    } className="return-button">
                        ⭠
                    </ArrowLeft>
                </div>
                <div className="connection-container-item">
                    <div className="connection-list-container">
                        <div className="connection-list-item">
                            <div className="connection-details-container">
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Ogrody działowe Rębiechowo III 03</div>
                                    <div
                                        style={{backgroundColor: "#459822", border: "2px solid green"}}
                                        className="connection-stop-time">12:03</div>
                                </div>
                                <div className="connection-routes-container">
                                    <div className="connection-route connection-route-item">
                                        <strong>171</strong>
                                        <BusFront color={"blue"}/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>11 min</p>
                                    </div>
                                    <div className="connection-route connection-route-item">
                                        <strong>6</strong>
                                        <TramFront color="red"/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>6 min</p>
                                    </div>
                                    <div className="connection-route connection-route-item">
                                        <FootprintsIcon color="yellow"/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>12 min</p>
                                    </div>
                                </div>
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Pruszcz Gdański Powstańców Warszawy/Plater 29</div>
                                    <div
                                        style={{backgroundColor: "#983a22", border:"2px solid red"}}
                                        className="connection-stop-time">12:21</div>
                                </div>
                            </div>
                            <div className="connection-departure"><strong>2 min</strong></div>
                        </div>
                        <div className="connection-list-item">
                            <div className="connection-details-container">
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Dworzec Główny 01</div>
                                    <div
                                        style={{backgroundColor: "#459822", border: "2px solid green"}}
                                        className="connection-stop-time">21:11</div>
                                </div>
                                <div className="connection-routes-container">
                                    <div className="connection-route connection-route-item">
                                        <strong>6</strong>
                                        <TramFront color={"red"}/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>12 min</p>
                                    </div>
                                </div>
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Miszewskiego 02</div>
                                    <div
                                        style={{backgroundColor: "#983a22", border:"2px solid red"}}
                                        className="connection-stop-time">12:21</div>
                                </div>
                            </div>
                            <div className="connection-departure"><strong>59 min</strong></div>
                        </div>
                        <div className="connection-list-item">
                            <div className="connection-details-container">
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Oliwa 01</div>
                                    <div
                                        style={{backgroundColor: "#459822", border: "2px solid green"}}
                                        className="connection-stop-time">10:00</div>
                                </div>
                                <div className="connection-routes-container">
                                    <div className="connection-route connection-route-item">
                                        <strong>171</strong>
                                        <BusFront color={"blue"}/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>5 min</p>
                                    </div>
                                    <div className="connection-route connection-route-item">
                                        <strong>26</strong>
                                        <BusFront color={"blue"}/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>12 min</p>
                                    </div>
                                </div>
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Pruszcz Gdański Powstańców Warszawy/Plater 29</div>
                                    <div
                                        style={{backgroundColor: "#983a22", border:"2px solid red"}}
                                        className="connection-stop-time">00:00</div>
                                </div>
                            </div>
                            <div className="connection-departure"><strong>10 min</strong></div>
                        </div>
                        <div className="connection-list-item">
                            <div className="connection-details-container">
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Ogrody działowe Rębiechowo III 03</div>
                                    <div
                                        style={{backgroundColor: "#459822", border: "2px solid green"}}
                                        className="connection-stop-time">12:03</div>
                                </div>
                                <div className="connection-routes-container">
                                    <div className="connection-route connection-route-item">
                                        <strong>171</strong>
                                        <BusFront color={"blue"}/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>11 min</p>
                                    </div>
                                    <div className="connection-route connection-route-item">
                                        <strong>6</strong>
                                        <TramFront color="red"/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>6 min</p>
                                    </div>
                                    <div className="connection-route connection-route-item">
                                        <FootprintsIcon color="yellow"/>
                                    </div>
                                    <div className="connection-transit connection-route-item">
                                        <ChevronsRightIcon />
                                        <p>12 min</p>
                                    </div>
                                </div>
                                <div className="connection-stop-item">
                                    <div className="connection-stop-name">Pruszcz Gdański Powstańców Warszawy/Plater 29</div>
                                    <div
                                        style={{backgroundColor: "#983a22", border:"2px solid red"}}
                                        className="connection-stop-time">12:21</div>
                                </div>
                            </div>
                            <div className="connection-departure"><strong>59 min</strong></div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
export default ConnectionComponent;

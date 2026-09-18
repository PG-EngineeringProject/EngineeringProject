import "./AppHeader.css";
import gdanskCrest from "/images/gdansk_crest.png";
import pgLogo from "/images/logo_gdansk_university_of_technology_white.png";

function AppHeader({show}: { show: boolean }) {
    return (
        <div
            className={"user-panel-header"}
            style={!show ? {display: "none", transition: "1.5s"} : {}}
        >
            <div className={"app-name"}>
        <span>
          PG
          <strong>Maps</strong>
        </span>
            </div>
            <div className={"logo"}>
                <img id={"gdansk-crest"} src={gdanskCrest} alt="Gdansk"/>
                <img
                    id={"pg-logo"}
                    src={pgLogo}
                    alt="Gdansk University Of Technology"
                />
            </div>
        </div>
    );
}

export default AppHeader;

import MapComponent from "../MapComponent/MapComponent.tsx";
import UserPanelComponent from "../UserPanelComponent/UserPanelComponent.tsx";

function HomeComponent() {
    return (
        <>
            <UserPanelComponent/>
            <MapComponent/>
        </>
    );
}

export default HomeComponent;
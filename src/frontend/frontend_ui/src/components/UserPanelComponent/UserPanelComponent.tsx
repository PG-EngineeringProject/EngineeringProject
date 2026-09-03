import TripSearchBar from "./TripSearchBar.tsx";

function UserPanelComponent() {
    return (
        <>
            <div style={{float: "left", width: "25%"}}>
                <label>Jadę z</label>
                <TripSearchBar/>
                <label>Jadę do</label>
                <TripSearchBar/>
            </div>
        </>
    );
}

export default UserPanelComponent;
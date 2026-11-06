import type {AvailableVehicleTypesDict, BikeStation} from "../../../models/BikeStation.ts";
import {Popup} from "react-leaflet";

export interface BikeStationPopupProps {
    bikeStation: BikeStation;
}

function BikeStationPopup({bikeStation}: BikeStationPopupProps) {
    return (<>
        <Popup
            closeButton={false}>
            <div>
                <strong>
                    {bikeStation.name}
                </strong>
                {bikeStation.address && (
                    <>
                        <br/>
                        Address: {bikeStation.address}
                    </>
                )}
                <br/>
                Available bikes
                {bikeStation.availableVehicles.byType.map((dict: AvailableVehicleTypesDict) => {
                    return (
                        <>
                            <br/>
                            {dict.vehicleType.propulsionType == 'HUMAN' ? 'Traditional' : 'Electric'} {dict.count}
                        </>
                    );
                })}
            </div>
        </Popup>
    </>);

}

export default BikeStationPopup;
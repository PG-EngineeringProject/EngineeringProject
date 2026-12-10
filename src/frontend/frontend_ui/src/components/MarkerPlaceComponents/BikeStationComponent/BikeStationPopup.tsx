import type {AvailableVehicleTypesDict, BikeStation} from "../../../models/BikeStation.ts";
import {Popup} from "react-leaflet";
import {Bike} from 'lucide-react';
import {formatAddress} from "../../../utils/AddressFormatter.ts";
import {ElectricBikeIcon} from "../../ElectricBikeIcon/ElectricBikeIcon.tsx";

export interface BikeStationPopupProps {
    bikeStation: BikeStation;
}

function BikeStationPopup({bikeStation}: BikeStationPopupProps) {
    return (<>
        <Popup
            closeButton={false}>
            <div className={"stop-popup-container"}>
                <div className={"stop-popup-name"}>
                    {bikeStation.name}
                </div>
                <div className={"stop-popup-description address-label"}>
                    {bikeStation.address && (
                        <>
                            {formatAddress(bikeStation.address)
                                .map(addressLine => <div>{addressLine}</div>
                                )}
                        </>
                    )}
                </div>
                <span className="available-bikes-label">
                    Dostępne rowery
                </span>
                <div className="row-display">
                    {bikeStation.availableVehicles.byType.map((dict: AvailableVehicleTypesDict, index: number) => {
                        const isElectric = dict.vehicleType.propulsionType === 'ELECTRIC_ASSIST';
                        const availableBikesCount = dict.count;
                        return (
                            <div className="bike-popup-info">
                                <div
                                    key={index}
                                    className={`route-popup-info bike-popup-info-badge number_BIKE${isElectric ? "_ELECTRIC" : ""}`}>
                                    {isElectric ? <ElectricBikeIcon/> : <Bike/>}
                                    <span className={`${availableBikesCount == 0 ? 'no-available-bikes' : ''}`}>
                                        {availableBikesCount}
                                    </span>
                                </div>
                                {isElectric ? <div>Elektryczny</div> : <div>Zwykły</div>}
                            </div>
                        );
                    })}
                </div>
            </div>
        </Popup>
    </>);

}

export default BikeStationPopup;
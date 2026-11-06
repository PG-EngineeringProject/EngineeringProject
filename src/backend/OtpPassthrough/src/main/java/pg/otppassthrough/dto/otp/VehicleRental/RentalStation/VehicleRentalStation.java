package pg.otppassthrough.dto.otp.VehicleRental.RentalStation;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import pg.otppassthrough.dto.otp.VehicleRental.RentalNetwork;
import pg.otppassthrough.dto.otp.VehicleRental.RentalUris;

@Getter
@Setter
@NoArgsConstructor
public class VehicleRentalStation {
    private boolean allowDropoff;
    private boolean allowDropoffNow;
    private boolean allowOverloading;
    private boolean allowPickup;
    private boolean allowPickupNow;
    private AvailableSpaces availableSpaces;
    private AvailableVehicles availableVehicles;
    private int capacity;
    private String stationId;
    private float lat;
    private float lon;
    private String name;
    private String address;
    private RentalNetwork rentalNetwork;
    private boolean operative;
    private boolean realtime;
    private RentalUris rentalUris;
}

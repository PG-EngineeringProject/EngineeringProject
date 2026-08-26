package pg.otppassthrough.dto.otp.VehicleRental.RentalStation;

import pg.otppassthrough.dto.otp.VehicleRental.RentalNetwork;
import pg.otppassthrough.dto.otp.VehicleRental.RentalUris;

public record VehicleRentalStation(
        boolean allowDropoff,
        boolean allowDropoffNow,
        boolean allowOverloading,
        boolean allowPickup,
        boolean allowPickupNow,
        AvailableSpaces availableSpaces,
        AvailableVehicles availableVehicles,
        int capacity,
        String stationId,
        float lat,
        float lon,
        String name,
        RentalNetwork rentalNetwork,
        boolean operative,
        boolean realtime,
        RentalUris rentalUris
        ) {
}

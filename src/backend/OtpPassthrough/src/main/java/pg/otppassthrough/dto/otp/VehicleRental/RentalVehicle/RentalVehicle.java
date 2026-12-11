package pg.otppassthrough.dto.otp.VehicleRental.RentalVehicle;

import pg.otppassthrough.dto.otp.VehicleRental.RentalNetwork;
import pg.otppassthrough.dto.otp.VehicleRental.VehicleType;
import pg.otppassthrough.dto.otp.VehicleRental.RentalUris;

public record RentalVehicle(
        boolean allowPickupNow,
        Fuel fuel,
        String vehicleId,
        float lat,
        float lon,
        String name,
        RentalNetwork rentalNetwork,
        boolean operative,
        RentalUris rentalUris,
        VehicleType vehicleType
) {
}

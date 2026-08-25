package pg.otppassthrough.dto.otp.VehicleRental.RentalStation;

import pg.otppassthrough.dto.otp.VehicleRental.VehicleType;

public record AvailableVehicleTypesDict(
        int count,
        VehicleType vehicleType
) {
}

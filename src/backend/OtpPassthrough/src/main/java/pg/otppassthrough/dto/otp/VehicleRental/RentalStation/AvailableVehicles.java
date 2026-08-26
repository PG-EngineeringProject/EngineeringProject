package pg.otppassthrough.dto.otp.VehicleRental.RentalStation;

import java.util.List;

public record AvailableVehicles(
        int total,
        List<AvailableVehicleTypesDict> byType
) {
}

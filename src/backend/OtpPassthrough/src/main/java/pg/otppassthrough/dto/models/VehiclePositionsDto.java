package pg.otppassthrough.dto.models;

import java.util.List;

public record VehiclePositionsDto(
        String lastUpdate,
        List<VehiclePosition> vehicles
) {}

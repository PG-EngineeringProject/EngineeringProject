package pg.otppassthrough.dto.models;

public record VehiclePosition(
        String routeShortName,
        Integer tripId,
        Integer routeId,
        String headsign,
        String vehicleCode,
        String vehicleService,
        Integer vehicleId,
        Integer speed,
        Integer direction,
        Integer delay,
        String scheduledTripStartTime,
        Float lat,
        Float lon,
        Integer gpsQuality
) {}

package pg.otppassthrough.dto.models;

public record ScheduleDeparture(
        String tripGtfsId,
        String departureTime
) {}

package pg.otppassthrough.dto.otp.StopDepartures;

public record StopTimeWithoutPattern(
        int scheduledDeparture,
        int realtimeDeparture,
        int departureDelay,
        boolean realtime,
        String realtimeState,
        String headsign,
        TripMin trip
) {
}

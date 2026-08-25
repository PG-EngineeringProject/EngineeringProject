package pg.otppassthrough.dto.otp.StopDepartures;

public record StopTimeWithoutPatern(
        int scheduledDeparture,
        int realtimeDeparture,
        int departureDelay,
        boolean realtime,
        String realtimeState,
        String headsign,
        Trip trip
) {
}

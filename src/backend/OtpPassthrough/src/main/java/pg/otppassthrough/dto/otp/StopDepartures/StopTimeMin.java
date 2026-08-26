package pg.otppassthrough.dto.otp.StopDepartures;

public record StopTimeMin(
        int realtimeDeparture,
        int scheduledDeparture,
        int departureDelay,
        boolean realtime,
        String realtimeState,
        String headsign,
        TripMinId trip
) {
}

package pg.otppassthrough.dto.otp.Trip;

public record StopTime(
        int arrivalDelay,
        int departureDelay,
        String dropoffType,
        String headsign,
        String pickupType,
        boolean realtime,
        int realtimeArrival,
        int realtimeDeparture,
        String realtimeState,
        int scheduledArrival,
        int scheduledDeparture,
        int serviceDay,
        int stopPosition,
        int stopPositionInPattern,
        boolean timepoint
) {
}

package pg.otppassthrough.dto.otp.StopDepartures;

import pg.otppassthrough.dto.otp.Connection.StopConnection;

public record StopTimeMin(
        int realtimeDeparture,
        int scheduledDeparture,
        int departureDelay,
        boolean realtime,
        String headsign,
        TripMinId trip,
        StopConnection stop
) {
}

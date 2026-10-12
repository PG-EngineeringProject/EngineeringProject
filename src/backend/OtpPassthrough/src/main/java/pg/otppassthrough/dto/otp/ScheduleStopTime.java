package pg.otppassthrough.dto.otp;

import pg.otppassthrough.dto.otp.StopDepartures.TripMin;

public record ScheduleStopTime(
        int scheduledArrival,
        int scheduledDeparture,
        int serviceDay,
        String headsign,
        TripMin trip
) {
}

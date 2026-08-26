package pg.otppassthrough.dto.otp.StopDepartures;

import pg.otppassthrough.dto.otp.Route;

public record TripMin(
        String gtfsId,
        Route route
) {
}

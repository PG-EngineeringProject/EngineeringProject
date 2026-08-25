package pg.otppassthrough.dto.otp.StopDepartures;

import pg.otppassthrough.dto.otp.Route;

public record Trip(
        String gtfsId,
        Route route
) {
}

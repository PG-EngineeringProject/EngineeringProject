package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.StopMin;

public record PlaceOrigin(String gtfsId, StopMin stop, String name, float lat, float lon, LegTime departure) {
}

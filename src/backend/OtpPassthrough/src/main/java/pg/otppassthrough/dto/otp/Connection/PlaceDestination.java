package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.StopMin;

public record PlaceDestination(String name, StopMin stop, float lat, float lon, LegTime arrival) {}

package pg.otppassthrough.dto.otp.StopDepartures;

import pg.otppassthrough.dto.otp.PatternMin;

import java.util.List;

public record StopTimeForPattern(
        PatternMin pattern,
        List<StopTimeMin> stoptimes
) {
}

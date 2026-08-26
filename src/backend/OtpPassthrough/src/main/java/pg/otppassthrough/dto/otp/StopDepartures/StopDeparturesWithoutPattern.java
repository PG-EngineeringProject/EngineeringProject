package pg.otppassthrough.dto.otp.StopDepartures;

import java.util.List;

public record StopDeparturesWithoutPattern(
        String gtfsId,
        String code,
        String name,
        float lat,
        float lon,
        List<StopTimeWithoutPattern> stoptimesWithoutPatterns
) {
}


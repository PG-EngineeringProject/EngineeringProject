package pg.otppassthrough.dto.otp;

import java.util.List;

public record RouteDetails(
        String gtfsId,
        String shortName,
        String mode,
        List<PatternMin> patterns,
        List<StopMin> stops
) {
}

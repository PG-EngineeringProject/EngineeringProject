package pg.otppassthrough.dto.otp;

import java.util.List;

public record Pattern(
        String code,
        int directionId,
        String headsign,
        String name,
        Route route,
        List<StopMin> stops,
        PatternGeometry patternGeometry,
        List<Coordinates> geometry
) {
}

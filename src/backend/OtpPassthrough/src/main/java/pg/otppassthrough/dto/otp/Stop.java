package pg.otppassthrough.dto.otp;

import java.util.List;

public record Stop(
        String gtfsId,
        String id,
        String code,
        String locationType,
        String name,
        float lat,
        float lon,
        List<Route> routes
) {}

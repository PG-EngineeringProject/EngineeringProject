package pg.otppassthrough.dto.otp;

import java.util.List;

public record StopSchedule(
        String name,
        String code,
        String gtfsId,
        List<StoptimesForServiceDate> stoptimesForServiceDate
) {
}

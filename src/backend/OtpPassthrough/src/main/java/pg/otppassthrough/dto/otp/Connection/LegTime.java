package pg.otppassthrough.dto.otp.Connection;

import java.time.Duration;
import java.time.OffsetDateTime;

public record LegTime(RealTimeEstimate estimated, OffsetDateTime scheduledTime) {

    public LegTime withEstimated(OffsetDateTime time, long delay) {
        Duration d = Duration.ofSeconds(delay);
        return new LegTime(new RealTimeEstimate(d, time), scheduledTime);
    }
}

package pg.otppassthrough.dto.otp.Connection;

import java.time.Duration;
import java.time.OffsetDateTime;

public record LegTime(RealTimeEstimate estimated, OffsetDateTime scheduledTime) {

    //Delay from Redis is stored in seconds.
    //TODO REFACTOR PSSO
    public LegTime withEstimated(OffsetDateTime time, long delay) {
        Duration d = Duration.ofMinutes(delay);
        OffsetDateTime nTime = time.plusSeconds(delay);
        return new LegTime(new RealTimeEstimate(d, nTime), scheduledTime);
    }
}

package pg.otppassthrough.dto.otp.Connection;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalUnit;

public record LegTime(RealTimeEstimate estimated, OffsetDateTime scheduledTime) {

    //Delay from Redis is stored in seconds.
    public LegTime withEstimated(OffsetDateTime time, long delay) {
        Duration d = Duration.ofMinutes(delay);
        OffsetDateTime nTime = time.plusMinutes(delay);
        int scheduleRounding = time.getSecond() > 30 ? 1 : 0;
        int estimatedRounding = nTime.getSecond() > 30 ? 1 : 0;
        OffsetDateTime nScheduled = scheduledTime.plusMinutes(scheduleRounding).truncatedTo(ChronoUnit.MINUTES);
        nTime = nTime.plusMinutes(estimatedRounding).truncatedTo(ChronoUnit.MINUTES);
        //Todo for test purposes add rounding both schedule and estimated time


        return new LegTime(new RealTimeEstimate(d, nTime),nScheduled);
    }
}

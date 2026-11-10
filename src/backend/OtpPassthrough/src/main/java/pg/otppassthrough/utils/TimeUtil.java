package pg.otppassthrough.utils;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.temporal.TemporalUnit;

public class TimeUtil {
    public static long getTimeDiff(OffsetDateTime timeA, OffsetDateTime timeB){
        if(timeA==null || timeB==null){
            return 0;
        }
        //TODO Check if the rounding is correct
        int timeARounding = timeA.getSecond() > 30 ? 1 : 0;
        int timeBRounding = timeB.getSecond() > 30 ? 1 : 0;
        timeA.plusMinutes(timeARounding);
        timeB.plusMinutes(timeBRounding);
        Duration diff = Duration.between(timeA, timeB);
        return diff.toMinutes();
    }

    public static OffsetDateTime addSeconds(OffsetDateTime moment, long seconds){
        return moment.plus(Duration.ofSeconds(seconds));
    }


}

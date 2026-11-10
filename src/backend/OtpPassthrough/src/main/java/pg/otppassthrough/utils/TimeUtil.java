package pg.otppassthrough.utils;

import java.time.Duration;
import java.time.OffsetDateTime;

public class TimeUtil {
    public static long getTimeDiff(OffsetDateTime timeA, OffsetDateTime timeB){
        if(timeA==null || timeB==null){
            return 0;
        }
        Duration diff = Duration.between(timeA, timeB);
        return diff.toMinutes();
    }

    public static OffsetDateTime addSeconds(OffsetDateTime moment, long seconds){
        return moment.plus(Duration.ofSeconds(seconds));
    }


}

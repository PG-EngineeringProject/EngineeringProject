package pg.otppassthrough.utils;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalUnit;

public class TimeUtil {
    public static long getTimeDiff(OffsetDateTime timeA, OffsetDateTime timeB){
        if(timeA==null || timeB==null){
            return 0;
        }
        Duration diff;
        long diffInMinutes;
        if (timeA.isBefore(timeB)) {
            diff = Duration.between(timeA, timeB);
            long diffInSeconds = diff.toMillis()/1000;
            diffInMinutes =  diffInSeconds/60 + ((diffInSeconds%60)>30 ? 1 : 0);
            return diffInMinutes;
        }else{
            diff = Duration.between(timeB, timeA);
            long diffInSeconds = diff.toMillis()/1000;
            diffInMinutes =  diffInSeconds/60 + ((diffInSeconds%60)>30 ? 1 : 0);
            return diffInMinutes*(-1);
        }
    }

    public static OffsetDateTime addSeconds(OffsetDateTime moment, long seconds){
        return moment.plus(Duration.ofSeconds(seconds));
    }

    public static OffsetDateTime addMinutes(OffsetDateTime moment, long minutes){
        return moment.plus(Duration.ofMinutes(minutes));
    }

    public static long toMinutes(long seconds){
        int rounding = ((seconds%60) >= 30 ? 1 : 0);
        return (seconds/60) + rounding;
    }

    public static OffsetDateTime truncate(OffsetDateTime moment){
        return moment.truncatedTo(ChronoUnit.MINUTES);
    }

}

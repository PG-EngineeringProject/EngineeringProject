package pg.otppassthrough.utils;

import io.lettuce.core.dynamic.annotation.Param;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.FieldSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.sql.Time;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.function.Supplier;
import java.util.stream.Stream;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.junit.jupiter.params.provider.Arguments.arguments;

class TimeUtilTest {
    static final List<Arguments> getTimeDiffArgs = Arrays.asList(
            arguments("2026-11-11T12:20:15Z", "2026-11-11T12:41:58Z", 22),
            arguments("2026-11-11T00:00:00Z", "2026-11-11T00:00:00Z",0),
            arguments("2026-11-11T23:25:33Z", "2026-11-12T00:39:27Z",74), //wrong
            arguments("2026-11-11T12:01:17Z", "2026-11-11T12:02:01Z",1),
            arguments("2026-11-11T20:01:59Z", "2026-11-11T20:13:30Z",12), //wrong
            arguments("2026-11-11T12:04:00Z", "2026-11-11T12:00:30Z",-3), //wrong
            arguments("2026-11-11T12:00:41Z", "2026-11-11T11:58:59Z",-2),
            arguments("2026-11-11T14:29:18Z","2026-11-11T14:20:47Z",-9), //wrong
            arguments("2026-11-12T00:02:30Z","2026-11-11T23:31:59Z",-31), //wrong
            arguments("2026-11-12T00:05:29Z","2026-11-11T23:20:59Z",-44)
    );
    static final List<Arguments> addSecondsArgs = Arrays.asList(
            arguments("2026-11-11T12:20:15Z", 30, "2026-11-11T12:20:45Z"),
            arguments("2026-11-11T12:20:15Z", 180, "2026-11-11T12:23:15Z"),
            arguments("2026-11-11T12:20:15Z",50,"2026-11-11T12:21:05Z"),
            arguments("2026-11-11T12:20:15Z", 0, "2026-11-11T12:20:15Z"),
            arguments("2026-11-11T12:20:15Z", -30, "2026-11-11T12:19:45Z"),
            arguments("2026-11-12T00:00:18Z",-20 , "2026-11-11T23:59:58Z")
    );

    @ParameterizedTest
    @FieldSource
    @DisplayName("getTimeDiff tests")
    void getTimeDiffArgs(String timeAString, String timeBString, int expectedDiff){
        //Arrange
        OffsetDateTime timeA = OffsetDateTime.parse(timeAString);
        OffsetDateTime timeB = OffsetDateTime.parse(timeBString);
        //Act
        long diffInMinutes = TimeUtil.getTimeDiff(timeA, timeB);
        //Assert
        assertEquals(expectedDiff,diffInMinutes);
    }

    @ParameterizedTest
    @FieldSource
    @DisplayName("addSeconds tests")
    void addSecondsArgs(String timeString, long durationInSeconds, String expectedTimeString){
        //Arrange
        OffsetDateTime time = OffsetDateTime.parse(timeString);
        //Act
        OffsetDateTime result = TimeUtil.addSeconds(time, durationInSeconds);
        //Assert
        assertEquals(expectedTimeString, result.toString());
    }

}
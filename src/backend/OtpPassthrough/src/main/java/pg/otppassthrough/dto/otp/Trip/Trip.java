package pg.otppassthrough.dto.otp.Trip;

import pg.otppassthrough.dto.otp.*;

import java.util.List;

public record Trip(
        List<String> activeDates,
        StopTime arrivalStoptime,
        StopTime departureStoptime,
        String directionId,
        String gtfsId,
        boolean isReplacement,
        PatternMin pattern,
        Route route,
        String routeShortName,
        String serviceId,
        String shapeId,
        List<Stop> stops,
        List<StopTime> stoptimes,
        String tripHeadsign,
        String wheelchairAccessible,
        Geometry tripGeometry,
        List<List<Float>> geometry
) {
}

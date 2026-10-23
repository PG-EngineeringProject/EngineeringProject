package pg.otppassthrough.dto.models;

import java.util.List;

public record RouteSchedule(
        String routeGtfsId,
        String routeShortName,
        String routeMode,
        String routeHeadsign,
        List<ScheduleDeparture> scheduleDepartures
) {
}

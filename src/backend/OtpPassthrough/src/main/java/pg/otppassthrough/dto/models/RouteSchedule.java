package pg.otppassthrough.dto.models;

import java.util.List;

public record RouteSchedule(
        String routeGtfsId,
        List<ScheduleDeparture> scheduleDepartures
) {
}

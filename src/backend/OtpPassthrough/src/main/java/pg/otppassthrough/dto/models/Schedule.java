package pg.otppassthrough.dto.models;

import java.util.List;

public record Schedule(
        String stopGtfsId,
        String stopName,
        List<RouteSchedule> routeSchedules
) {}

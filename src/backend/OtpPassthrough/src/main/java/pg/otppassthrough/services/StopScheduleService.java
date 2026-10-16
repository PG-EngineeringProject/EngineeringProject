package pg.otppassthrough.services;

import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.models.RouteSchedule;
import pg.otppassthrough.dto.models.Schedule;
import pg.otppassthrough.dto.models.ScheduleDeparture;
import pg.otppassthrough.dto.otp.ScheduleStopTime;
import pg.otppassthrough.dto.otp.StopSchedule;
import pg.otppassthrough.dto.otp.StoptimesForServiceDate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class StopScheduleService {
    private static String formatSecondsTimeString(int totalSeconds) {
        int secondsInDay = Math.floorMod(totalSeconds, 86400);

        int hours = secondsInDay / 3600;
        int minutes = (secondsInDay % 3600) / 60;

        return String.format("%02d:%02d", hours, minutes);
    }

    public Schedule mapToSchedule(StopSchedule stopSchedule) {
        String stopGtfsId = stopSchedule.gtfsId();
        String stopName = stopSchedule.name();

        Map<String, List<ScheduleDeparture>> scheduleMap = new HashMap<>();

        for (StoptimesForServiceDate stoptimesForServiceDate : stopSchedule.stoptimesForServiceDate()) {
            for (ScheduleStopTime scheduleStopTime : stoptimesForServiceDate.stoptimes()) {
                String routeId = scheduleStopTime.trip().route().gtfsId();

                scheduleMap.computeIfAbsent(routeId, _ -> new ArrayList<>());
                scheduleMap.get(routeId).add(new ScheduleDeparture(scheduleStopTime.trip().gtfsId(), formatSecondsTimeString(scheduleStopTime.scheduledDeparture())));
            }
        }

        List<RouteSchedule> routeSchedules = new ArrayList<>();
        for (Map.Entry<String, List<ScheduleDeparture>> entry : scheduleMap.entrySet()) {
            List<ScheduleDeparture> sortedScheduleDepartures = entry.getValue().stream()
                    .sorted(Comparator.comparing(ScheduleDeparture::departureTime))
                    .collect(Collectors.toList());

            routeSchedules.add(new RouteSchedule(entry.getKey(), sortedScheduleDepartures));
        }

        routeSchedules.sort(Comparator.comparing(RouteSchedule::routeGtfsId));

        return new Schedule(
                stopGtfsId,
                stopName,
                routeSchedules
        );
    }
}

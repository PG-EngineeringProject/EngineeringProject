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
    private record RouteScheduleKey(String routeGtfsId, String routeShortName, String routeMode, String routeHeadsign) {}

    private static String formatSecondsTimeString(int totalSeconds) {
        int secondsInDay = Math.floorMod(totalSeconds, 86400);

        int hours = secondsInDay / 3600;
        int minutes = (secondsInDay % 3600) / 60;

        return String.format("%02d:%02d", hours, minutes);
    }

    public Schedule mapToSchedule(StopSchedule stopSchedule) {
        String stopGtfsId = stopSchedule.gtfsId();
        String stopName = stopSchedule.name();

        Map<RouteScheduleKey, List<ScheduleDeparture>> scheduleMap = new HashMap<>();

        for (StoptimesForServiceDate stoptimesForServiceDate : stopSchedule.stoptimesForServiceDate()) {
            for (ScheduleStopTime scheduleStopTime : stoptimesForServiceDate.stoptimes()) {
                String routeId = scheduleStopTime.trip().route().gtfsId();
                String routeShortName = scheduleStopTime.trip().route().shortName();
                String routeMode = scheduleStopTime.trip().route().mode();
                String routeHeadsign = scheduleStopTime.headsign();
                RouteScheduleKey routeScheduleKey = new RouteScheduleKey(routeId, routeShortName, routeMode, routeHeadsign);

                scheduleMap.computeIfAbsent(routeScheduleKey, _ -> new ArrayList<>());
                scheduleMap.get(routeScheduleKey).add(new ScheduleDeparture(scheduleStopTime.trip().gtfsId(), formatSecondsTimeString(scheduleStopTime.scheduledDeparture())));
            }
        }

        List<RouteSchedule> routeSchedules = new ArrayList<>();
        for (Map.Entry<RouteScheduleKey, List<ScheduleDeparture>> entry : scheduleMap.entrySet()) {
            List<ScheduleDeparture> sortedScheduleDepartures = entry.getValue().stream()
                    .sorted(Comparator.comparing(sd -> sd == null ? "" : sd.departureTime()))
                    .collect(Collectors.toList());

            routeSchedules.add(new RouteSchedule(
                    entry.getKey().routeGtfsId(),
                    entry.getKey().routeShortName(),
                    entry.getKey().routeMode(),
                    entry.getKey().routeHeadsign(),
                    sortedScheduleDepartures
            ));
        }

        routeSchedules.sort(Comparator
                .comparing(rs -> rs == null ? "" :((RouteSchedule) rs).routeShortName())
                .thenComparing(rs -> rs == null ? "" :((RouteSchedule) rs).routeHeadsign())
                .thenComparing(rs -> rs == null ? "" :((RouteSchedule) rs).routeGtfsId()));

        return new Schedule(
                stopGtfsId,
                stopName,
                routeSchedules
        );
    }
}

package pg.otppassthrough.controllers;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pg.otppassthrough.dto.models.Schedule;
import pg.otppassthrough.dto.otp.Stop;
import pg.otppassthrough.dto.otp.StopDepartures.PaginatedStops;
import pg.otppassthrough.dto.otp.StopDepartures.StopDeparturesForPattern;
import pg.otppassthrough.dto.otp.StopDepartures.StopDeparturesWithoutPattern;
import pg.otppassthrough.dto.otp.StopDepartures.StopExtractedDepartures;
import pg.otppassthrough.dto.otp.StopSchedule;
import pg.otppassthrough.exceptions.DeparturesEmptyException;
import pg.otppassthrough.services.DeparturesService;
import pg.otppassthrough.services.StopScheduleService;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.Collection;
import java.util.Map;
import java.util.List;

@RequestMapping("/api/stops")
@RestController
public class StopsController {
    private final DeparturesService departuresService;
    private final StopScheduleService stopScheduleService;
    private final HttpGraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(StopsController.class);
    private final List<String> discardList = Arrays.asList(
            "Baza Hallera T1",
            "Baza Rudniki 01",
            "Baza Sztukowska 01",
            "Dworzec PKS 09",
            "Dworzec PKS 10"
    );
    public StopsController(HttpGraphQlClient graphQlClient, DeparturesService departuresService, StopScheduleService stopScheduleService) {
        this.departuresService = departuresService;
        this.graphQlClient = graphQlClient;
        this.stopScheduleService = stopScheduleService;
    }

    @GetMapping
    public ResponseEntity<Collection<Stop>> getStops() {
        try {
            List<Stop> departures = graphQlClient
                    .documentName("stops")
                    .retrieve("stops")
                    .toEntityList(Stop.class)
                    .block();

            return ResponseEntity.ok(
                departures.stream()
                        .filter(stop -> !discardList.contains(stop.name()))
                        .toList()
            );
        } catch (Exception e) {
            log.error("Error fetching stops", e);
            return ResponseEntity.notFound().build();
        }
    }


    @GetMapping("{id}")
    public ResponseEntity<Stop> getStopById(@PathVariable String id) {
        try {
            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("stop")
                            .variable("id", id)
                            .retrieve("stop")
                            .toEntity(Stop.class)
                            .block());
        } catch (Exception e) {
            log.error("Error fetching stop by id: {}", id, e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("{id}/upcoming-departures")
    public ResponseEntity<List<StopExtractedDepartures>> getStopUpcomingDeparturesById(
            @PathVariable String id,
            @RequestParam(required = false) Integer numberOfDepartures
    ) {
        try {
            Map<String, Object> variables = Map.of(
                    "stopId", id,
                    "numberOfDepartures", numberOfDepartures == null ? 5 : numberOfDepartures
            );
            var stopDepartures = graphQlClient
                    .documentName("upcoming_departures_by_stop_id")
                    .variables(variables)
                    .retrieve("stop")
                    .toEntity(StopDeparturesWithoutPattern.class)
                    .block();
            var result = departuresService.getExtractedDepartures(stopDepartures);
            return ResponseEntity.ok(result);
        } catch (DeparturesEmptyException e) {
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            log.error("Error fetching stop upcoming departures by id: {}", id, e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("{id}/time-range-departures")
    public ResponseEntity<StopDeparturesForPattern> getStopDeparturesById(
            @PathVariable String id,
            @RequestParam Integer timeRange,
            @RequestParam(required = false) Integer numberOfDepartures
    ) {
        try {
            Map<String, Object> variables = Map.of(
                    "stopId", id,
                    "timeRange", timeRange,
                    "numberOfDepartures", numberOfDepartures == null ? 5 : numberOfDepartures
            );

            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("departures_in_time_range")
                            .variables(variables)
                            .retrieve("stop")
                            .toEntity(StopDeparturesForPattern.class)
                            .block()
            );
        } catch (Exception e) {
            log.error("Error fetching stop departures by id: {}", id, e);
            return ResponseEntity.notFound().build();
        }
    }

    private String getFormattedDate() {
        LocalDate today = LocalDate.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");
        return today.format(formatter);
    }

    @GetMapping("{id}/schedule")
    public ResponseEntity<Schedule> getStopScheduleById(
            @PathVariable String id,
            @RequestParam(required = false) String date
    ) {
        try {
            Map<String, Object> variables = Map.of(
                    "stopId", id,
                    "date", date == null ? getFormattedDate() : date
            );


            StopSchedule otpStopSchedule = graphQlClient
                                                .documentName("stop_schedule")
                                                .variables(variables)
                                                .retrieve("stop")
                                                .toEntity(StopSchedule.class)
                                                .block();

            Schedule schedule = stopScheduleService.mapToSchedule(otpStopSchedule);

            return ResponseEntity.ok(schedule);
        } catch (Exception e) {
            log.error("Error fetching stop departures by id: {}", id, e);
            return ResponseEntity.notFound().build();
        }
    }
}

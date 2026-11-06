package pg.otppassthrough.controllers;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.GraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pg.otppassthrough.dto.mappers.ConnectionMapper;
import pg.otppassthrough.dto.models.ConnectionDto;
import pg.otppassthrough.dto.models.ConnectionStopDto;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnectionPage;
import pg.otppassthrough.services.PlanConnectionService;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/plans")
public class PlanController {
    private final GraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(PlanController.class);
    private final PlanConnectionService planConnectionService;

    public PlanController(GraphQlClient graphQlClient, PlanConnectionService planConnectionService) {
        this.planConnectionService = planConnectionService;
        this.graphQlClient = graphQlClient;
    }

    // Add Variables: [PlanDateTimeInput, PlanLabeledLocationInput, PlanModesInput,
    // PlanLabeledLocationInput]
    // Params: LocalDateTime earliestDeparture, float originLon, float originLat,
    // float destinationLon, float destinationLat
    @GetMapping
    public ResponseEntity<?> plans(@RequestParam OffsetDateTime earliestDeparture,
            @RequestParam float originLon,
            @RequestParam float originLat,
            @RequestParam float destinationLon,
            @RequestParam float destinationLat,
            @RequestParam Integer first,
            @RequestParam String searchWindow) {
        ConnectionDto connection = new ConnectionDto(earliestDeparture,
                new ConnectionStopDto(originLon, originLat),
                new ConnectionStopDto(destinationLon, destinationLat),
                first, searchWindow);
        Map<String, Object> arguments = ConnectionMapper.toQueryArguments(connection);
        try {
            var connections = graphQlClient
                    .documentName("plan_connection")
                    .variables(arguments)
                    .retrieve("planConnection")
                    .toEntity(PlanConnection.class)
                    .block();
            if (connections == null) {
                return ResponseEntity.notFound().build();
            }
            var delays = planConnectionService.getPlanTripsDelays(connections);
            Map<String, Object> result = Map.of("planConnection", connections, "delays", delays);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/page")
    public ResponseEntity<?> getConnectionPage(@RequestParam float originLon,
                                               @RequestParam float originLat,
                                               @RequestParam float destinationLon,
                                               @RequestParam float destinationLat,
                                               @RequestParam String after,
                                               @RequestParam int first
                                               ) {
        PlanConnectionPage page = new PlanConnectionPage(new ConnectionStopDto(originLon, originLat), new ConnectionStopDto(destinationLon, destinationLat), after, first);
        try{
            Map<String, Object> arguments = ConnectionMapper.toQueryArguments(page);
            var connections = graphQlClient
                    .documentName("plan_connection")
                    .variables(arguments)
                    .retrieve("planConnection")
                    .toEntity(PlanConnection.class)
                    .block();
            if (connections == null) {
                return ResponseEntity.notFound().build();
            }
            var delays = planConnectionService.getPlanTripsDelays(connections);
            Map<String, Object> result = Map.of("planConnection", connections, "delays", delays);
            return ResponseEntity.ok(result);
        }catch(Exception e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}

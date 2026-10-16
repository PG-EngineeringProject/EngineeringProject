package pg.otppassthrough.controllers;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.GraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import pg.otppassthrough.dto.mappers.ConnectionMapper;
import pg.otppassthrough.dto.models.ConnectionDto;
import pg.otppassthrough.dto.models.ConnectionStopDto;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/plans")
public class PlanController {
    private final GraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(PlanController.class);

    public PlanController(GraphQlClient graphQlClient) {
        this.graphQlClient = graphQlClient;
    }

    //Add Variables: [PlanDateTimeInput, PlanLabeledLocationInput, PlanModesInput, PlanLabeledLocationInput]
    //Params: LocalDateTime earliestDeparture, float originLon, float originLat, float destinationLon, float destinationLat
    @GetMapping
    public ResponseEntity<?> plans(@RequestParam OffsetDateTime earliestDeparture,
                                   @RequestParam float originLon,
                                   @RequestParam float originLat,
                                   @RequestParam float destinationLon,
                                   @RequestParam float destinationLat
    ) {
        ConnectionDto connection = new ConnectionDto(earliestDeparture,
                new ConnectionStopDto(originLon, originLat),
                new ConnectionStopDto(destinationLon, destinationLat)
        );
       Map<String,Object> arguments = ConnectionMapper.toQueryArguments(connection);
       try{
           return ResponseEntity.ok(graphQlClient
                    .documentName("plan_connection")
                   .variables(arguments)
                    .retrieve("planConnection")
                   .toEntity(PlanConnection.class)
                    .block());
       }catch (Exception e){
           return ResponseEntity.badRequest().body(e.getMessage());
       }
    }
}

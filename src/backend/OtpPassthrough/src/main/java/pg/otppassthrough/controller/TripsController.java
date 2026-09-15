package pg.otppassthrough.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pg.otppassthrough.dto.otp.StopDepartures.TripMin;
import pg.otppassthrough.dto.otp.Trip.Trip;

@RequestMapping("/api/trips")
@RestController
public class TripsController {
    private final HttpGraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(TripsController.class);

    public TripsController(HttpGraphQlClient graphQlClient) {
        this.graphQlClient = graphQlClient;
    }

    @GetMapping("{id}")
    public ResponseEntity<Trip> getTripById(@PathVariable String id) {
        try{
            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("trip_details_by_id")
                            .variable("id", id)
                            .retrieve("trip")
                            .toEntity(Trip.class)
                            .block());
        }catch (Exception e){
            log.error("Error fetching trip by id: {}", id, e);
            return ResponseEntity.notFound().build();
        }
    }
}

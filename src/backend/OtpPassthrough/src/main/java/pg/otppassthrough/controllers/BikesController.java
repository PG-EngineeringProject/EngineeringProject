package pg.otppassthrough.controllers;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pg.otppassthrough.dto.otp.VehicleRental.RentalStation.VehicleRentalStation;
import pg.otppassthrough.dto.otp.VehicleRental.RentalVehicle.RentalVehicle;

import java.util.Collection;

@RequestMapping("/api/bikes")
@RestController
public class BikesController {
    private final HttpGraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(BikesController.class);

    public BikesController(HttpGraphQlClient graphQlClient) {
        this.graphQlClient = graphQlClient;
    }

    @GetMapping
    public ResponseEntity<Collection<RentalVehicle>> getBikes() {
        try {
            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("bikes")
                            .retrieve("rentalVehicles")
                            .toEntityList(RentalVehicle.class)
                            .block());
        } catch (Exception e) {
            log.error("Error fetching bikes", e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stations")
    public ResponseEntity<Collection<VehicleRentalStation>> getBikesStations() {
        try {
            var result = graphQlClient
                    .documentName("bike_stations")
                    .retrieve("vehicleRentalStations")
                    .toEntityList(VehicleRentalStation.class)
                    .block();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Error fetching bike stations", e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stations/{bikeStationId}")
    public ResponseEntity<VehicleRentalStation> getBikesStationById(
            @PathVariable String bikeStationId
    ) {
        try {
            var result = graphQlClient
                    .documentName("bike_station_details")
                    .variable("id", bikeStationId)
                    .retrieve("vehicleRentalStation")
                    .toEntity(VehicleRentalStation.class)
                    .block();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Error fetching bike stations", e);
            return ResponseEntity.notFound().build();
        }
    }
}

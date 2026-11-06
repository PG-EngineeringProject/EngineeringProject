package pg.otppassthrough.controllers;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.codec.DecodingException;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.core.io.buffer.DataBufferLimitException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientException;
import pg.otppassthrough.dto.otp.VehicleRental.RentalStation.VehicleRentalStation;
import pg.otppassthrough.dto.otp.VehicleRental.RentalVehicle.RentalVehicle;
import tools.jackson.databind.JsonNode;

import java.io.IOException;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

@RequestMapping("/api/bikes")
@RestController
public class BikesController {
    private final HttpGraphQlClient graphQlClient;
    private final WebClient stationInformationClient;
    private final String stationInformationUrl;
    private static final Logger log = LoggerFactory.getLogger(BikesController.class);

    public BikesController(
            HttpGraphQlClient graphQlClient,
            @Value("${mevo.station-information.url}") String stationInformationUrl) {
        this.graphQlClient = graphQlClient;
        ExchangeStrategies strategies = ExchangeStrategies.builder()
                .codecs(codecs -> codecs.defaultCodecs().maxInMemorySize(2 * 1024 * 1024))
                .build();
        this.stationInformationClient = WebClient.builder()
                .exchangeStrategies(strategies)
                .build();
        this.stationInformationUrl = stationInformationUrl;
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
            var stations = graphQlClient
                    .documentName("bike_stations")
                    .retrieve("vehicleRentalStations")
                    .toEntityList(VehicleRentalStation.class)
                    .block();
            if (stations == null) {
                return ResponseEntity.ok(null);
            }
            var addresses = fetchStationAddresses();
            var result = stations.stream()
                    .map(station -> {
                        station.setAddress(station.getName() == null
                                ? null
                                : addresses.get(station.getName().strip()));
                        return station;
                    })
                    .toList();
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
            var bikeStation = graphQlClient
                    .documentName("bike_station_details")
                    .variable("id", bikeStationId)
                    .retrieve("vehicleRentalStation")
                    .toEntity(VehicleRentalStation.class)
                    .block();

            if(bikeStation == null) {
                throw new IOException();
            }

            var addresses = fetchStationAddresses();
            bikeStation.setAddress(addresses.get(bikeStation.getName().strip()));

            return ResponseEntity.ok(bikeStation);
        } catch (Exception e) {
            log.error("Error fetching bike stations", e);
            return ResponseEntity.notFound().build();
        }
    }

    private Map<String, String> fetchStationAddresses() {
        try {
            JsonNode feed = stationInformationClient.get()
                    .uri(stationInformationUrl)
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();
            JsonNode stations = feed == null ? null : feed.path("data").path("stations");
            if (stations == null || !stations.isArray()) {
                log.warn("Mevo station information feed did not contain a stations list");
                return Map.of();
            }

            Map<String, String> addressesByName = new HashMap<>();
            for (JsonNode station : stations) {
                String address = station.path("address").stringValue();
                if (address == null || address.isBlank()) {
                    address = station.path("cross_street").stringValue();
                }
                if (address == null || address.isBlank()) {
                    continue;
                }

                String stationName = station.path("name").stringValue();
                if (stationName != null && !stationName.isBlank()) {
                    addressesByName.putIfAbsent(stationName.strip(), address);
                }
            }
            return addressesByName;
        } catch (WebClientException | DecodingException | DataBufferLimitException e) {
            log.warn("Unable to fetch Mevo station addresses; returning stations without addresses", e);
            return Map.of();
        }
    }
}

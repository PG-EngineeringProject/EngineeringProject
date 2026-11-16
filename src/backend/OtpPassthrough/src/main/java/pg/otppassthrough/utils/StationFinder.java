package pg.otppassthrough.utils;

import lombok.RequiredArgsConstructor;
import org.springframework.graphql.client.GraphQlClient;
import org.springframework.stereotype.Component;
import pg.otppassthrough.dto.otp.VehicleRental.RentalStation.VehicleRentalStation;

import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class StationFinder {
    private final GraphQlClient graphQlClient;

    public double getDistance(float lat, float lon, VehicleRentalStation station) {
        return Math.sqrt(Math.pow((lat - station.getLat()), 2) + Math.pow((lon - station.getLon()), 2));
    }

    public VehicleRentalStation findClosestStation(float lat, float lon) throws Exception {
        var stations = graphQlClient
                .documentName("bike_stations")
                .retrieve("vehicleRentalStations")
                .toEntityList(VehicleRentalStation.class)
                .block();
        if (stations == null) {
            throw new Exception("Error fetching bike stations");
        }
        Map<Double, VehicleRentalStation> distances = new HashMap<>();
        stations.forEach(station -> {
            double dist = getDistance(lat, lon, station);
            distances.put(dist, station);
        });
        return distances.entrySet()
                .stream().sorted((a, b) -> a.getKey().compareTo(b.getKey()))
                .map(s -> s.getValue())
                .findFirst().orElseThrow(()->new Exception("Error finding closest bike station"));
    }
}

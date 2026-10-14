package pg.otppassthrough.schedulers;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.gson.Gson;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.models.VehiclePosition;
import pg.otppassthrough.dto.models.VehiclePositionsDto;
import pg.otppassthrough.repositories.VehiclePositionsRepository;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class VehiclePositionsScheduler {
    private static final Logger log = LoggerFactory.getLogger(VehiclePositionsScheduler.class);
    private final int vehiclePositionsFetchIntervalMilliseconds = 20_000;
    private final String vehiclePositionsUriString = "https://ckan2.multimediagdansk.pl/gpsPositions?v=2";

    private final HttpRequest getVehiclePositionsRequest = HttpRequest.newBuilder()
            .uri(new URI(vehiclePositionsUriString))
            .build();
    private final Gson gson = new Gson();
    private static final ObjectMapper MAPPER = new ObjectMapper();
    private final VehiclePositionsRepository vehiclePositionsRepository;

    public VehiclePositionsScheduler(VehiclePositionsRepository vehiclePositionsRepository) throws URISyntaxException {
        this.vehiclePositionsRepository = vehiclePositionsRepository;
    }

    private String generateVehiclePositionKey(VehiclePosition vehiclePosition) {
//        ZoneId localZone = ZoneId.systemDefault();
//        ZoneOffset offset = localZone.getRules().getOffset(Instant.now());

        try {
            OffsetDateTime rawTimestamp = OffsetDateTime.parse(vehiclePosition.scheduledTripStartTime());

            OffsetDateTime convertedTimestamp = rawTimestamp.withOffsetSameInstant(ZoneOffset.ofHours(2));

            String key = "1:"
                    + vehiclePosition.routeShortName()
                    + String.format("%02d", convertedTimestamp.getYear())
                    + String.format("%02d", convertedTimestamp.getMonthValue())
                    + String.format("%02d", convertedTimestamp.getDayOfMonth())
                    + String.format("%02d", convertedTimestamp.getHour())
                    + String.format("%02d", convertedTimestamp.getMinute())
                    + "_"
                    + vehiclePosition.tripId()
                    + "_"
                    + vehiclePosition.vehicleService();

            return key;
        } catch (NullPointerException e) {
            return null;
        }
    }

    @Scheduled(fixedRate = vehiclePositionsFetchIntervalMilliseconds)
    public void updateVehiclePositions() throws IOException, InterruptedException {
        HttpResponse<String> getVehiclePositionsResponse = HttpClient.newHttpClient().send(getVehiclePositionsRequest, HttpResponse.BodyHandlers.ofString());
        String vehiclePositionsString = getVehiclePositionsResponse.body();

        VehiclePositionsDto vehiclePositionsDto = gson.fromJson(vehiclePositionsString, VehiclePositionsDto.class);
        List<VehiclePosition> vehiclePositions = vehiclePositionsDto.vehicles();
        log.info("Fetched {} vehicle positions", vehiclePositions.size());

        Map<String, Map<String, String>> vehiclePositionsMap = new HashMap<>();
        for (VehiclePosition vp : vehiclePositions) {
            String key = generateVehiclePositionKey(vp);

            if (key == null) {
                continue;
            }

            Map<String, String> vpMap = MAPPER.convertValue(
                    vp,
                    new TypeReference<>() {
                    }
            );
            vehiclePositionsMap.put(key, vpMap);
        }

        vehiclePositionsRepository.saveVehiclePositions(vehiclePositionsMap);
    }
}

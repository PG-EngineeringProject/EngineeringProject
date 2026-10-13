package pg.otppassthrough.repositories;

import io.lettuce.core.RedisClient;
import io.lettuce.core.RedisURI;
import io.lettuce.core.api.StatefulRedisConnection;
import io.lettuce.core.api.async.RedisAsyncCommands;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Repository;

import java.util.Collections;
import java.util.Map;

@Repository
public class VehiclePositionsRepository {
    private static final Logger log = LoggerFactory.getLogger(VehiclePositionsRepository.class);

    private final RedisURI uri = RedisURI.Builder.redis("localhost", 6379).build();
    private final RedisClient client = RedisClient.create(uri);
    private final StatefulRedisConnection<String, String> connection = client.connect();
    private final RedisAsyncCommands<String, String> async = connection.async();

    public void saveVehiclePositions(Map<String, Map<String, String>> vehiclePositions) {
        vehiclePositions.forEach(async::hset);
        log.info("Saved {} vehicle positions", vehiclePositions.size());
    }

    public Map<String, String> getVehiclePosition(String key) {
        try {
            Map<String, String> result = async.hgetall(key).get();
            log.info("Fetched vehicle position for key {}", key);
            return result;
        } catch (Exception ex) {
            log.error("Error fetching vehicle position for key {}: {}", key, ex.getMessage());
            return Collections.emptyMap();
        }
    }
}

package pg.otppassthrough.repositories;

import io.lettuce.core.RedisClient;
import io.lettuce.core.RedisURI;
import io.lettuce.core.api.StatefulRedisConnection;
import io.lettuce.core.api.async.RedisAsyncCommands;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

import java.util.Collections;
import java.util.Map;

@Repository
public class VehiclePositionsRepository {
    private static final Logger log = LoggerFactory.getLogger(VehiclePositionsRepository.class);

    private final RedisAsyncCommands<String, String> async;

    public VehiclePositionsRepository(
            @Value("${spring.data.redis.host}") String redisHost,
            @Value("${spring.data.redis.port:6379}") int redisPort) {
        RedisURI uri = RedisURI.Builder.redis(redisHost, redisPort).build();
        RedisClient client = RedisClient.create(uri);
        StatefulRedisConnection<String, String> connection = client.connect();
        async = connection.async();
    }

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

    public String getVehicleDelay(String key){
        try{
            String result = async.hget(key, "delay").get();
            log.info("Fetched vehicle delay for key {}", key);
            if(result == null){ //TODO handling of non existing redis key
                return "0";
            }
            return result;
        }catch(Exception ex){
            log.error ("Error fetching vehicle delay for key {}: {}", key, ex.getMessage());
            return "";
        }
    }



}

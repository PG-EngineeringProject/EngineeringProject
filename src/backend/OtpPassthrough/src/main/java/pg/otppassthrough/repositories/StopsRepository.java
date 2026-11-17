package pg.otppassthrough.repositories;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.lettuce.core.KeyValue;
import io.lettuce.core.RedisClient;
import io.lettuce.core.RedisURI;
import io.lettuce.core.api.StatefulRedisConnection;
import io.lettuce.core.api.async.RedisAsyncCommands;
import jakarta.validation.constraints.Max;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Repository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import pg.otppassthrough.dto.otp.StationPersist;
import pg.otppassthrough.dto.otp.Stop;
import pg.otppassthrough.dto.otp.StopPersist;
import pg.otppassthrough.dto.otp.StopUpdate;
import pg.otppassthrough.dto.otp.VehicleRental.RentalStation.VehicleRentalStation;
import tools.jackson.databind.annotation.JsonDeserialize;

import java.net.URI;
import java.net.URISyntaxException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.io.IOException;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class StopsRepository {
    private final RedisAsyncCommands<String,String> async;
    private final Logger logger = LoggerFactory.getLogger(StopsRepository.class);
    private final int timeIntervalMiliseconds = 86_400_000;
    private final HttpGraphQlClient graphQlClient;
    private final ObjectMapper objectMapper= new ObjectMapper();;


    public StopsRepository(@Value("${spring.data.redis.host}") String host, @Value("${spring.data.redis.port}") int port,HttpGraphQlClient graphQlClient) {
        this.graphQlClient =  graphQlClient;
        RedisURI redisURI = RedisURI.Builder.redis(host, port).build();
        RedisClient redisClient = RedisClient.create(redisURI);
        StatefulRedisConnection<String, String> connection = redisClient.connect();
        async = connection.async();
    }

    //TODO Fix redis key naming
    public String getKeyFromName(String stopName){
        return "1:" + stopName.replace(' ','_');
    }

    public String getKeyFromPosition(Float lat, Float lon){
        return "1: " + lat.toString() + "_" + lon.toString();
    }

    public List<KeyValue<String, String>> getStopPosition(String stopName){
        try{
            String stopKey = getKeyFromName(stopName);
            List<KeyValue<String, String>> stopPosition = async.hmget(stopKey, "lat","lon").get();
            if(stopPosition.get(0).isEmpty() || stopPosition.get(1).isEmpty()){
                logger.error("Error. Provided stop: {} does not exist",stopName);
            }
            logger.info("Positions of {} fetched", stopName);
            return stopPosition;
        }catch (Exception e){
            logger.error("Error fetching stop position for {}: {}",stopName, e.getMessage());
            return Collections.emptyList();
        }
    }

    public String getStopNameByPosition(float lat, float lon) {
        try{
            String key = getKeyFromPosition(lat,lon);
            String value = async.get(key).get();
            if(value.isEmpty()){
                logger.error("Error fetching stop name for {}: {}",lat,lon);
            }
            return value;
        }catch (Exception e){
            return "";
        }
    }

    @Scheduled(fixedRate = timeIntervalMiliseconds, initialDelay = 5_000)
    public void onApplicationEvent(){
        List<Stop> stops = graphQlClient
                .documentName("stops")
                .retrieve("stops")
                .toEntityList(Stop.class)
                .block();
        List<StopPersist> stopsPersists = stops.stream()
                .map(stop -> new StopPersist(stop.gtfsId(),stop.id(),stop.code(), stop.name(),stop.lat(),stop.lon()))
                .toList();

        logger.debug("Stops fetched");
        Map<String, Map<String,String>> stopsMap = new HashMap<>();
        Map<String, String> stopNameIndexes = new HashMap<>();
        for(StopPersist stop : stopsPersists) {
           String key = getKeyFromName(stop.name());
           Map<String,String> sMap = objectMapper.convertValue(
                   stop,
                   new TypeReference<>() {}
           );
           stopsMap.put(key, sMap);
           stopNameIndexes.put(getKeyFromPosition(stop.lat(), stop.lon()), stop.name());
        }
        stopsMap.forEach(async::hset);
        stopNameIndexes.forEach(async::set);
        logger.info("Stops data persisted");

        List<VehicleRentalStation> stations = graphQlClient
                .documentName("bike_stations")
                .retrieve("vehicleRentalStations")
                .toEntityList(VehicleRentalStation.class)
                .block();
        logger.info("Station data fetched");

        List<StationPersist> stationsPersist = stations.stream()
                .map(station -> new StationPersist(station.getName(), station.getLat(), station.getLon()))
                .toList();

        Map<String, Map<String,String>> stationMap = new HashMap<>();
        Map<String, String> stationNameIndexes = new HashMap<>();
        for(StationPersist station : stationsPersist) {
            String key = getKeyFromName(station.name());
            Map<String,String> stMap = objectMapper.convertValue(
                    station,
                    new TypeReference<>(){}
            );
            stationMap.put(key, stMap);
            stationNameIndexes.put(getKeyFromPosition(station.lat(), station.lon()), station.name());
        }
        stationMap.forEach(async::hset);
        stationNameIndexes.forEach(async::set);
        logger.info("Station data persisted.");

    }
}

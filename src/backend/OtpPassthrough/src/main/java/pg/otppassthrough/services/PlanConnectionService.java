package pg.otppassthrough.services;

import io.lettuce.core.KeyValue;
import lombok.RequiredArgsConstructor;
import org.springframework.graphql.client.GraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.mappers.ConnectionMapper;
import pg.otppassthrough.dto.otp.Connection.Plan.*;
import pg.otppassthrough.dto.otp.Trip.TripDelay;
import pg.otppassthrough.repositories.StopsRepository;
import pg.otppassthrough.repositories.VehiclePositionsRepository;

import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlanConnectionService {
    private final VehiclePositionsRepository vehiclePositionsRepository;
    private final StopsRepository stopsRepository;
    private final GraphQlClient graphQlClient;
    private final PlanConnectionMiddleware planConnectionMiddleware;

//    public Map<String, Integer> getPlanTripsDelays(List<PlanEdge> edges){
//        Map<String, Integer> delays = new HashMap<>();
//        edges.forEach((edge) -> {
//                 edge.node().legs().stream()
//                    .filter(leg -> Arrays.asList("BUS","TRAM").contains(leg.mode().name()))
//                    .forEach(leg -> {
//                        int delay = Integer.parseInt(vehiclePositionsRepository.getVehicleDelay(leg.trip().gtfsId()));
//                       delays.put(leg.trip().gtfsId(), delay);
//                    });
//        });
//        return delays;
//    }

    public Map<String, Object> getConnectionPlan(PlanConnectionRequest connection){
        //Fetch the lon,lat from Redis
        List<KeyValue<String,String>> origin = stopsRepository.getStopPosition(connection.getOriginName());
        List<KeyValue<String,String>> destination = stopsRepository.getStopPosition(connection.getDestinationName());
        Map<String,Object> arguments = ConnectionMapper.toQueryArguments(connection, origin, destination);

        PlanConnection connections = graphQlClient
                .documentName("plan_connection")
                .variables(arguments)
                .retrieve("planConnection")
                .toEntity(PlanConnection.class)
                .block();
        if(connections == null){
            throw new RuntimeException("No connections found for trip: "+ connection.getOriginName() +" -> "+ connection.getDestinationName());
        }
        Map<String, Integer> delays = getPlanTripsDelays(connections.edges());
        List<PlanEdge> delayedEdges = planConnectionMiddleware.delaysMiddleware(connections.edges(), delays);
        List<PlanEdge> filteredEdges = planConnectionMiddleware.initMiddleware(connections).stream()
            .map(planConnectionMiddleware::edgeMiddleware)
            //.map(planConnectionMiddleware::anomaliesMiddleware)
            .toList();

        List<TripDelay> delays = getPlanTripsDelays(filteredEdges);
        return Map.of("planConnection", new PlanConnection(filteredEdges, connections.pageInfo()), "delays", delays);
    }


}

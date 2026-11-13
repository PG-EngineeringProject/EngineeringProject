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
        List<PlanEdge> delayedEdges = planConnectionMiddleware.delaysMiddleware(connections.edges());
        List<PlanEdge> filteredEdges = planConnectionMiddleware.initMiddleware(delayedEdges).stream()
            .map(planConnectionMiddleware::edgeMiddleware)
            .filter(Objects::nonNull)
            .toList();
        return Map.of("planConnection", new PlanConnection(filteredEdges, connections.pageInfo()));
    }
}

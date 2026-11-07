package pg.otppassthrough.services;

import io.lettuce.core.KeyValue;
import org.springframework.graphql.client.GraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.mappers.ConnectionMapper;
import pg.otppassthrough.dto.otp.Connection.Plan.*;
import pg.otppassthrough.dto.otp.Trip.TripDelay;
import pg.otppassthrough.repositories.StopsRepository;
import pg.otppassthrough.repositories.VehiclePositionsRepository;

import java.util.Arrays;
import java.util.Map;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PlanConnectionService {
    private final VehiclePositionsRepository vehiclePositionsRepository;
    private final StopsRepository stopsRepository;
    private final GraphQlClient graphQlClient;

    public PlanConnectionService(VehiclePositionsRepository vehiclePositionsRepository, StopsRepository stopsRepository,GraphQlClient graphQlClient) {
        this.vehiclePositionsRepository = vehiclePositionsRepository;
        this.stopsRepository = stopsRepository;
        this.graphQlClient = graphQlClient;
    }

    public List<TripDelay> getPlanTripsDelays(PlanConnection plan){
        return plan.edges().stream().map((edge) -> {
            return edge.node().legs().stream()
                    .filter(leg -> Arrays.asList("BUS","TRAM").contains(leg.mode().name()))
                    .map(leg -> {
                        int delay = Integer.parseInt(vehiclePositionsRepository.getVehicleDelay(leg.trip().gtfsId()));
                        return new TripDelay(leg.trip().gtfsId(), delay);
                    }).toList();
        }).filter(list -> !list.isEmpty())
        .flatMap((list) -> list.stream())
        .toList();
    }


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
        List<TripDelay> delays = getPlanTripsDelays(connections);
        return Map.of("planConnection", connections, "delays", delays);
    }

//    public void connectionMiddleware(PlanConnection plan){
//        List<PlanEdge> nonWalkingEdges = plan.edges()
//                .stream()
//                //Eliminate walking edge
//                .filter(edge -> edge.node().legs().stream().anyMatch(leg -> Arrays.asList("TRAM","BUS","BICYCLE").contains(leg.mode().name())))
//                .map(node -> {
//                    String endStop = node.node().legs().getLast().to().name();
//                    String startStop = node.node().legs().getFirst().to().name();
//                    if(startStop.equals("Origin")){
//                        startStop =
//                    }
//                })
//    }

    public void parseConnections(PlanConnection plan, List<TripDelay> delays) {



    }
}

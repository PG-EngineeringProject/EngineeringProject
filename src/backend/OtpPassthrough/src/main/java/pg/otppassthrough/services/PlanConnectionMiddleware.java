package pg.otppassthrough.services;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;
import pg.otppassthrough.repositories.StopsRepository;
import pg.otppassthrough.utils.ItineraryPrototype;

import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class PlanConnectionMiddleware {
    private final StopsRepository stopsRepository;



    public List<PlanEdge> anomaliesFilter(PlanConnection plan){
        List<PlanEdge> nonWalkingEdges = plan.edges()
                .stream()
                //Eliminate walking edge
                .filter(edge -> edge.node().legs().stream().anyMatch(leg -> Arrays.asList("TRAM","BUS","BICYCLE").contains(leg.mode().name())))
                .map(node -> {
                    String startStop = node.node().legs().getFirst().from().name();
                    String endStop = node.node().legs().getLast().to().name();
                    if(startStop.equals("Origin")){
                        startStop = stopsRepository.getStopNameByPosition(node.node().legs().getFirst().from().lat(), node.node().legs().getFirst().from().lon());
                    }
                    if(startStop.equals(node.node().legs().getFirst().to().name())){ //#1 Anomaly Guard
                        node.node().legs().removeFirst();
                    }
                    if(endStop.equals("Destination")){
                        endStop = stopsRepository.getStopNameByPosition(node.node().legs().getLast().from().lat(), node.node().legs().getLast().from().lon());
                    }
                    if(node.node().legs().getLast().from().name().equals(endStop)){
                        node.node().legs().removeLast();
                    }
                    return new PlanEdge(ItineraryPrototype.copyWithId(node.node()));
                }).toList();
        return nonWalkingEdges;
    }



}

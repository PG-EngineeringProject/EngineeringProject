package pg.otppassthrough.services;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pg.otppassthrough.dto.otp.Connection.Leg;
import pg.otppassthrough.dto.otp.Connection.Mode;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;
import pg.otppassthrough.repositories.StopsRepository;
import pg.otppassthrough.utils.ItineraryPrototype;
import pg.otppassthrough.utils.TimeUtil;

import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.IntStream;

@Component
@RequiredArgsConstructor
public class PlanConnectionMiddleware {
    private final StopsRepository stopsRepository;



    public List<PlanEdge> initMiddleware(PlanConnection plan){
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


    //TODO
    public List<PlanEdge> anomaliesMiddleware(PlanEdge edge){
        var result = IntStream.range(0, edge.node().legs().size())
                .mapToObj(i -> {
                    Leg leg = edge.node().legs().get(i);
                    if(leg.mode().equals(Mode.WALK)){
                        if (i == 0){
                            //First walking leg handling
                            //OffsetDateTime currArr = leg.to().arrival().scheduledTime();
                        }else{
                            OffsetDateTime prevArr = edge.node().legs().get(i-1).to().arrival().scheduledTime();
                            OffsetDateTime currDep = leg.from().departure().scheduledTime();
                            long timeDiff = TimeUtil.getTimeDiff(prevArr, currDep);
                            if(timeDiff < 0){
                                //There is an anomaly
                            }
                        }
                    }
                    return edge.node().legs().get(i);
                }).toList();
        return null;
    }
}

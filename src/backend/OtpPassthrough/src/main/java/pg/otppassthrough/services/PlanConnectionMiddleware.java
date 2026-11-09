package pg.otppassthrough.services;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pg.otppassthrough.dto.otp.Connection.Leg;
import pg.otppassthrough.dto.otp.Connection.Mode;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;
import pg.otppassthrough.dto.otp.Trip.TripDelay;
import pg.otppassthrough.repositories.StopsRepository;
import pg.otppassthrough.repositories.VehiclePositionsRepository;
import pg.otppassthrough.utils.ItineraryPrototype;
import pg.otppassthrough.utils.TimeUtil;

import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.IntStream;

@Component
@RequiredArgsConstructor
public class PlanConnectionMiddleware {
    private final StopsRepository stopsRepository;
    private final VehiclePositionsRepository vehiclePositionsRepository;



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



    //TODO Check if valid
    public List<PlanEdge> delaysMiddleware(List<PlanEdge> edges, Map<String, Integer> delays){
        List<PlanEdge> result = edges.stream()
                .map(edge -> {
                    List<Leg> legs = edge.node().legs().stream()
                            .filter(leg -> Arrays.asList("BUS","TRAM").contains(leg.mode().name()))
                            .map(leg -> {
                                long delay = Integer.parseInt(vehiclePositionsRepository.getVehicleDelay(leg.trip().gtfsId()));
                                long transitionTime = TimeUtil.getTimeDiff(leg.from().departure().scheduledTime(), leg.to().arrival().scheduledTime());
                                OffsetDateTime nStart = TimeUtil.addMinutes(leg.from().departure().scheduledTime(), delay);
                                OffsetDateTime nEnd = TimeUtil.addMinutes(nStart, transitionTime);
                                return leg.withDepartureEstimated(nEnd, delay).withArrivalEstimated(nStart, delay);
                            }).toList();
                    return edge.withLegs(legs);
                }).toList();
        return result;
    }


    public PlanEdge anomaliesMiddleware(PlanEdge edge){

        int i = 0;
        int connectionTime = 0; //Tracks minutes from the beginning of a trip
        for(Leg leg : edge.node().legs()){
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
            i++;
        }
//        var result = IntStream.range(0, edge.node().legs().size())
//                .mapToObj(i -> {
//                    Leg leg = edge.node().legs().get(i);
//                    if(leg.mode().equals(Mode.WALK)){
//                        if (i == 0){
//                            //First walking leg handling
//                            //OffsetDateTime currArr = leg.to().arrival().scheduledTime();
//                        }else{
//                            OffsetDateTime prevArr = edge.node().legs().get(i-1).to().arrival().scheduledTime();
//                            OffsetDateTime currDep = leg.from().departure().scheduledTime();
//                            long timeDiff = TimeUtil.getTimeDiff(prevArr, currDep);
//                            if(timeDiff < 0){
//                                //There is an anomaly
//                            }
//                        }
//                    }
//                    return edge.node().legs().get(i);
//                }).toList();
        return null;
    }

    public PlanEdge edgeMiddleware(PlanEdge edge){
        OffsetDateTime tripStartHour = edge.node().legs().getFirst().from().departure().scheduledTime();
        List<Leg> filteredLegs = IntStream.range(0, edge.node().legs().size())
                .mapToObj(i -> {
                    Leg leg =  edge.node().legs().get(i);
                    if(i == 0) return edge.node().legs().getFirst();
                    OffsetDateTime arr = edge.node().legs().get(i-1).to().arrival().scheduledTime();
                    OffsetDateTime dep = leg.from().departure().scheduledTime();
                    long timeDiff = TimeUtil.getTimeDiff(arr, dep);
                    if(timeDiff < 0){
                        if(leg.mode().equals(Mode.WALK)) return null;
                        Leg updatedLeg = leg.withDepartureScheduled(arr).withArrivalScheduled(dep);
                        return updatedLeg;
                    }
                    return leg;
                })
                .filter(Objects::nonNull)
                .toList();
        PlanEdge newEdge = new PlanEdge(ItineraryPrototype.copyWithLegs(edge.node(), filteredLegs)); //TODO Make this an interface
        OffsetDateTime tripEndHour = edge.node().legs().getLast().to().arrival().scheduledTime();
        PlanEdge result = newEdge.withStart(tripStartHour).withEnd(tripEndHour);
        return result;
    }
}

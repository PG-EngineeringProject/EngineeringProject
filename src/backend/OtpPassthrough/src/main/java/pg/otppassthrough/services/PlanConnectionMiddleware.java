package pg.otppassthrough.services;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import pg.otppassthrough.dto.otp.Connection.Leg;
import pg.otppassthrough.dto.otp.Connection.Mode;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;
import pg.otppassthrough.repositories.StopsRepository;
import pg.otppassthrough.repositories.VehiclePositionsRepository;
import pg.otppassthrough.utils.IdProvider;
import pg.otppassthrough.utils.StationFinder;
import pg.otppassthrough.utils.TimeUtil;

import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.IntStream;

@Component
@RequiredArgsConstructor
public class PlanConnectionMiddleware {
    private final StopsRepository stopsRepository;
    private final VehiclePositionsRepository vehiclePositionsRepository;
    private final StationFinder stationFinder;
    private final Logger logger = LoggerFactory.getLogger(PlanConnectionMiddleware.class);
    ///
    /// 1. Replaces 'Origin', 'Destination', 'Electric bike', 'Traditional bike' names for actual stop names
    /// 2. Filters edges that has only walking Legs (No TRAM, BUS, BICYCLE)
    /// 3. Checks whether first or last leg of an edge is corrupted (A -> A transition). If this is the case it removes the leg.
    /// 4. Generates unique ID for each edge.
    ///
    public List<PlanEdge> initMiddleware(List<PlanEdge> edges){
       var result =  edges
                .stream()
                //Eliminate walking edge
                .filter(edge -> edge.node().legs().stream().anyMatch(leg -> Arrays.asList("TRAM","BUS","BICYCLE").contains(leg.mode().name())))
                .map(node -> {
                    List<Leg> nLegs = new ArrayList<>();
                    node.node().legs().forEach(leg -> {
                        if(leg.mode() == Mode.BICYCLE) {
                            if (Arrays.asList("Electric bike", "Traditional bike").contains(leg.from().name())) {
                                String stationName = stopsRepository.getStopNameByPosition(leg.from().lat(), leg.from().lon());
                                if (stationName.isEmpty()) {
                                    try {
                                        stationName = stationFinder.findClosestStation(leg.from().lat(), leg.from().lon()).getName();
                                    } catch (Exception e) {
                                        return;
                                    }
                                }
                                leg = leg.withFromName(stationName);
                                logger.info("Electric bike station name changed");
                            }
                            if (Arrays.asList("Electric bike", "Traditional bike").contains(leg.to().name())) {
                                String stationName = stopsRepository.getStopNameByPosition(leg.to().lat(), leg.to().lon());
                                if (stationName.isEmpty()) {
                                    try {
                                        stationName = stationFinder.findClosestStation(leg.to().lat(), leg.to().lon()).getName();
                                    } catch (Exception e) {
                                        return;
                                    }
                                }
                                leg = leg.withToName(stationName);
                                logger.info("Traditional bike station name changed");
                            }
                        }
                        nLegs.addLast(leg);
                    });
                    node = node.withLegs(nLegs);
                    String startStopTo = node.node().legs().getFirst().to().name();
                    String startStopFrom = node.node().legs().getFirst().from().name();
                    String endStopTo = node.node().legs().getLast().to().name();
                    String endStopFrom = node.node().legs().getLast().from().name();
                    if(startStopFrom.equals(startStopTo)){ //#1 Anomaly Guard
                        node = node.withLegs(new ArrayList<>(node.node().legs().subList(1, node.node().legs().size())));
                    }
                    if(startStopFrom.equals("Origin")){ //#2 Anomaly Guard
                        startStopFrom = stopsRepository.getStopNameByPosition(node.node().legs().getFirst().from().lat(), node.node().legs().getFirst().from().lon());
                        if(startStopFrom.equals(startStopTo)){
                            node = node.withLegs(new ArrayList<>(node.node().legs().subList(1, node.node().legs().size())));
                        }
                    }
                    if(endStopFrom.equals(endStopTo)){ //#3 Anomaly Guard
                        node = node.withLegs(new ArrayList<>(node.node().legs().subList(0, node.node().legs().size()-1)));
                    }
                    if(endStopTo.equals("Destination")){ //#4 Anomaly Guard
                        endStopTo = stopsRepository.getStopNameByPosition(node.node().legs().getLast().to().lat(), node.node().legs().getLast().to().lon());
                        if(endStopTo.equals(endStopFrom)){
                            node = node.withLegs(new ArrayList<>(node.node().legs().subList(0, node.node().legs().size()-1)));
                        }
                    }
                    return node.withId(IdProvider.generateId(node));
                }).toList();
       return result;
    }


    ///
    /// 1. Fetches delay for each leg and stores delayed time in {estimated} parameter of {to, from}
    ///    If there is no delay {estimated.time}=={scheduledTime}
    ///
    public List<PlanEdge> delaysMiddleware(List<PlanEdge> edges){
        return edges.stream()
                .map(edge -> {
                    List<Leg> legs = edge.node().legs().stream()
                            .map(leg -> {
                                long delay;
                                if(Arrays.asList("WALK","BICYCLE").contains(leg.mode().name())){
                                    delay = 0;
                                }else{
                                    delay = Integer.parseInt(vehiclePositionsRepository.getVehicleDelay(leg.trip().gtfsId()));
                                    delay = delay < 0 ? 0 : delay;
                                }
                                Leg nLeg = leg.withDepartureEstimated(leg.from().departure().scheduledTime(), TimeUtil.toMinutes(delay))
                                        .withArrivalEstimated(leg.to().arrival().scheduledTime(), TimeUtil.toMinutes(delay));
                                return nLeg;
                            }).toList();
                    return edge.withLegs(legs);
                }).toList();
    }

    /// 1. For each leg check if leg(i).arrTime > leg(i).depTime. If this is the case for 'WALK' mode,
    ///    then the anomaly must be checked, otherwise the edge is discarded.
    /// 2. Sets the final start, end parameters for an edge.
    ///
    public PlanEdge edgeMiddleware(PlanEdge edge){
        List<Leg> filteredLegs = new ArrayList<>();
        IntStream.range(0, edge.node().legs().size())
        .forEach(i -> {
            Leg leg =  edge.node().legs().get(i);
            OffsetDateTime dep = leg.from().departure().estimated().time();
            OffsetDateTime arr = leg.to().arrival().estimated().time();
            if(i == 0){
                if (edge.node().legs().size() == 1) {
                    filteredLegs.addLast(leg);
                    return;
                }
                OffsetDateTime followingDep = edge.node().legs().get(i+1).from().departure().estimated().time();
                if (followingDep.isBefore(arr)) {
                    long transitionDuration = TimeUtil.getTimeDiff(dep, arr) * (-1);
                    OffsetDateTime lastMoment = TimeUtil.addMinutes(followingDep, transitionDuration);
                    OffsetDateTime currTime = OffsetDateTime.now();
                    if(lastMoment.isAfter(currTime)){
                        leg = leg.withDepartureEstimated(lastMoment, 0)
                                .withArrivalEstimated(followingDep, 0);
                    }else{
                        leg = null;
                    }
                }
                filteredLegs.addLast(leg);
                return;
            }
            if(filteredLegs.stream().anyMatch(Objects::isNull)) return;
            OffsetDateTime lastArr = filteredLegs.get(i-1).to().arrival().estimated().time();
            long timeDiff = TimeUtil.getTimeDiff(lastArr, dep);
            if(timeDiff < 0){
                if(!leg.mode().equals(Mode.WALK)){
                    filteredLegs.addLast(null);
                    return;
                }
               leg = leg.withDepartureEstimated(dep, Math.abs(timeDiff))
                        .withArrivalEstimated(arr, Math.abs(timeDiff));
            }
            filteredLegs.addLast(leg);
        });
        if (filteredLegs.stream().anyMatch(Objects::isNull)){
            return null;
        }
        PlanEdge newEdge = edge.withLegs(filteredLegs);
        OffsetDateTime tripStartHour = newEdge.node().legs().getFirst().from().departure().estimated().time();
        OffsetDateTime tripEndHour = newEdge.node().legs().getLast().to().arrival().estimated().time();
        return newEdge.withStart(tripStartHour).withEnd(tripEndHour);
    }
}

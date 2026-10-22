package pg.otppassthrough.services;

import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Trip.TripDelay;
import pg.otppassthrough.repositories.VehiclePositionsRepository;

import java.util.Arrays;
import java.util.Map;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PlanConnectionService {
    private final VehiclePositionsRepository vehiclePositionsRepository;
    public PlanConnectionService(VehiclePositionsRepository vehiclePositionsRepository) {
        this.vehiclePositionsRepository = vehiclePositionsRepository;
    }

    public List<TripDelay> getPlanTripsDelays(PlanConnection plan){
        //TODO For each trip in the connection node, retrieve its delay so the connections view can be up to date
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

}

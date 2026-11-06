package pg.otppassthrough.services;

import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdgeZip;
import pg.otppassthrough.dto.otp.Trip.TripDelay;
import pg.otppassthrough.repositories.VehiclePositionsRepository;

import java.util.Arrays;
import java.util.Map;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PlanConnectionService {
    private final VehiclePositionsRepository vehiclePositionsRepository;
    public PlanConnectionService(VehiclePositionsRepository vehiclePositionsRepository) {
        this.vehiclePositionsRepository = vehiclePositionsRepository;
    }

    public String generateId(String base){
        return UUID.fromString(base).toString();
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

    /*
    * #1 Jeśli pierwszy odcinek jest pieszy odcinek: from:Miszewskiego 01 to:Miszewskiego 01 mode:WALk to pominąć?
    * #2 Jeśli przedostatni odcinek kończy się u Celu, a kolejny zaczyna u Celu i kończy u Celu i jest pieszy, to ostatnia noga w ogóle ma nie być brana pod uwagę
    * #3 Jeśli ostatni odcinek zaczyna sie u Celu i kończy u Celu i jest pieszy, jest do wyrzucenia
    * #4
    * */
    public void parseConnections(PlanConnection plan, List<TripDelay> delays) {
//        var zipNodes = plan.edges().stream()
//                .map(edge -> {
//                    return new PlanEdgeZip(edge.node().)
//                })
    }

}

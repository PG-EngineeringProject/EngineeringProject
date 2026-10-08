package pg.otppassthrough.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.models.VehiclePosition;
import pg.otppassthrough.repositories.VehiclePositionsRepository;

import java.util.Map;

@Service
public class VehiclePositionsService {
    private final VehiclePositionsRepository vehiclePositionsRepository;
    private static final ObjectMapper MAPPER = new ObjectMapper();


    public VehiclePositionsService(VehiclePositionsRepository vehiclePositionsRepository) {
        this.vehiclePositionsRepository = vehiclePositionsRepository;
    }

    public VehiclePosition getVehiclePositionById(String id) {
        Map<String, String> vehiclePositionMap = vehiclePositionsRepository.getVehiclePosition(id);

        return MAPPER.convertValue(vehiclePositionMap, VehiclePosition.class);
    }
}

package pg.otppassthrough.controllers;

// import org.slf4j.Logger;
// import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pg.otppassthrough.dto.models.VehiclePosition;
import pg.otppassthrough.services.VehiclePositionsService;

@RequestMapping("/api/vehiclePositions")
@RestController
public class VehiclePositionsController {
    // Never used, but might be useful in the future
    // private static final Logger log = LoggerFactory.getLogger(VehiclePositionsController.class);
    private final VehiclePositionsService vehiclePositionsService;

    public VehiclePositionsController(VehiclePositionsService vehiclePositionsService) {
        this.vehiclePositionsService = vehiclePositionsService;
    }

    @GetMapping("{id}")
    public ResponseEntity<VehiclePosition> getVehiclePositionById(@PathVariable String id) {
        VehiclePosition vehiclePosition = vehiclePositionsService.getVehiclePositionById(id);

        return ResponseEntity.ok(vehiclePosition);
    }
}

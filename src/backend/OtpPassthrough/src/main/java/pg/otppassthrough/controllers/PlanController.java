package pg.otppassthrough.controllers;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.GraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnectionRequest;
import pg.otppassthrough.repositories.StopsRepository;
import pg.otppassthrough.services.PlanConnectionService;

import java.time.OffsetDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
public class PlanController {
    private final PlanConnectionService planConnectionService;
    private final Logger logger = LoggerFactory.getLogger(PlanController.class);

    @GetMapping
    public ResponseEntity<?> getConnectionPlans(
            @RequestParam String originName,
            @RequestParam String destinationName,
            @RequestParam String searchWindow,
            @RequestParam Integer first,
            @RequestParam(required = false) String after,
            @RequestParam(required = false) OffsetDateTime earliestDeparture
    ) {
        PlanConnectionRequest planConnectionRequest = PlanConnectionRequest.builder()
                .originName(originName)
                .destinationName(destinationName)
                .first(first)
                .searchWindow(searchWindow)
                .after(after)
                .earliestDeparture(earliestDeparture)
                .build();
        try{
            Map<String, Object> result = planConnectionService.getConnectionPlan(planConnectionRequest);
            return ResponseEntity.ok(result);
        }catch (Exception e){
            logger.error("Error getting connection plan for " + originName + " " + destinationName+". " + e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }
}

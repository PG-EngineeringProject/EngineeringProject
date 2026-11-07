package pg.otppassthrough.controllers;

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
public class PlanController {
    private final GraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(PlanController.class);
    private final PlanConnectionService planConnectionService;
    private final StopsRepository stopsRepository;
    public PlanController(GraphQlClient graphQlClient, PlanConnectionService planConnectionService, StopsRepository stopsRepository) {
        this.planConnectionService = planConnectionService;
        this.graphQlClient = graphQlClient;
        this.stopsRepository= stopsRepository;
    }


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
            return ResponseEntity.notFound().build();
        }
    }

//    @GetMapping("/page")
//    public ResponseEntity<?> getConnectionPage(@RequestParam String originName,
//                                               @RequestParam String destinationName,
//                                               @RequestParam String after,
//                                               @RequestParam int first
//                                               ) {
//        PlanConnectionPage page = new PlanConnectionPage(originName,destinationName, after, first);
//        try{
//            Map<String, Object> result = planConnectionService.getConnectionPage(page);
//            return ResponseEntity.ok(result);
//        }catch(Exception e){
//            return ResponseEntity.badRequest().body(e.getMessage());
//        }
//    }



}

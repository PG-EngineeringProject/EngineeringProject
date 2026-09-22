package pg.otppassthrough.controllers;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pg.otppassthrough.dto.otp.Route;
import pg.otppassthrough.dto.otp.RouteDetails;

import java.util.Collection;

@RequestMapping("/api/routes")
@RestController
public class RoutesController {
    private final HttpGraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(RoutesController.class);

    public RoutesController(HttpGraphQlClient graphQlClient) {
        this.graphQlClient = graphQlClient;
    }

    @GetMapping
    public ResponseEntity<Collection<Route>> getRoutes() {
        try {
            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("routes")
                            .retrieve("routes")
                            .toEntityList(Route.class)
                            .block());
        } catch (Exception e) {
            log.error("Error fetching routes", e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("{routeName}")
    public ResponseEntity<Collection<RouteDetails>> getRouteByName(@PathVariable String routeName) {
        try{
            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("route_details_by_name")
                            .variable("name", routeName)
                            .retrieve("routes")
                            .toEntityList(RouteDetails.class)
                            .block());
        }catch (Exception e){
            log.error("Error fetching route by name: {}", routeName, e);
            return ResponseEntity.notFound().build();
        }
    }
}

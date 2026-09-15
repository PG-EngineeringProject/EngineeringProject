package pg.otppassthrough.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pg.otppassthrough.dto.otp.Agency;
import reactor.core.publisher.Mono;

import java.util.Collection;
import java.util.List;

@RequestMapping("/api/agencies")
@RestController
public class AgenciesController {
    private final HttpGraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(AgenciesController.class);

    public AgenciesController(HttpGraphQlClient graphQlClient) {
        this.graphQlClient = graphQlClient;
    }

    @GetMapping
    public ResponseEntity<Collection<Agency>> getAgencies() {
        try {
            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("agencies")
                            .retrieve("agencies")
                            .toEntityList(Agency.class)
                            .block());
        } catch (Exception e) {
            log.error("Error fetching agencies", e);
            return ResponseEntity.notFound().build();
        }
    }
}

package pg.otppassthrough.controllers;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pg.otppassthrough.dto.otp.Pattern;

@RequestMapping("/api/patterns")
@RestController
public class PatternsController {
    private final HttpGraphQlClient graphQlClient;
    private static final Logger log = LoggerFactory.getLogger(PatternsController.class);

    public PatternsController(HttpGraphQlClient graphQlClient) {
        this.graphQlClient = graphQlClient;
    }

    @GetMapping("{id}")
    public ResponseEntity<Pattern> getPatternById(@PathVariable String id) {
        try {
            return ResponseEntity.ok(
                    graphQlClient
                            .documentName("pattern_details_by_id")
                            .variable("id", id)
                            .retrieve("pattern")
                            .toEntity(Pattern.class)
                            .block());
        } catch (Exception e) {
            log.error("Error fetching pattern by id: {}", id, e);
            return ResponseEntity.notFound().build();
        }
    }
}

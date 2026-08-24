package pg.otppassthrough.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class GraphQlClientConfig {
    @Value("${otp.graphql.url}")
    private String graphqlUrl;

    @Bean
    public HttpGraphQlClient graphQlClient() {
        WebClient webClient = WebClient.builder()
                .baseUrl(graphqlUrl)
                .build();

        return HttpGraphQlClient.create(webClient);
    }
}

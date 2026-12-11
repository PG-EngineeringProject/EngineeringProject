package pg.otppassthrough.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ResourceLoader;
import org.springframework.graphql.client.HttpGraphQlClient;
import org.springframework.graphql.support.ResourceDocumentSource;
import org.springframework.util.unit.DataSize;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Configuration
public class GraphQlClientConfig {
    @Value("${otp.graphql.url}")
    private String graphqlUrl;

    @Bean
    public HttpGraphQlClient graphQlClient(ResourceLoader resourceLoader) {
        final int size = (int) DataSize.ofMegabytes(2).toBytes();

        final ExchangeStrategies strategies = ExchangeStrategies.builder()
                .codecs(codecs -> codecs.defaultCodecs().maxInMemorySize(size))
                .build();

        final WebClient webClient = WebClient.builder()
                .baseUrl(graphqlUrl)
                .exchangeStrategies(strategies)
                .build();

        final ResourceDocumentSource documentSource = new ResourceDocumentSource(
                List.of(resourceLoader.getResource("classpath:graphql/documents/")),
                ResourceDocumentSource.FILE_EXTENSIONS
        );

        return HttpGraphQlClient.builder(webClient)
                .documentSource(documentSource)
                .build();
    }
}

package pg.otppassthrough.services;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import org.springframework.core.io.ResourceLoader;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;
import tools.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
class PlanConnectionMiddlewareTest {
    private List<PlanEdge> testEdges;
    private List<PlanEdge> resultEdges;

    @Autowired
    ResourceLoader resourceLoader;
    @Autowired
    PlanConnectionMiddleware planConnectionMiddleware;

    @BeforeEach
    public void init() throws IOException {
        var resource = resourceLoader.getResource("classpath:data/middleware/init/data.json").getFile();
        ObjectMapper mapper = new ObjectMapper();
        var obj = mapper.readValue(resource, PlanConnection.class);
        testEdges = obj.edges();
        resource = resourceLoader.getResource("classpath:data/middleware/init/expected.json").getFile();
        mapper = new ObjectMapper();
        obj = mapper.readValue(resource, PlanConnection.class);
        resultEdges = obj.edges();
    }

    @Test
    void initMiddlewareShouldReturnFilteredEdges(){
        //Act
        List<PlanEdge> result = planConnectionMiddleware.initMiddleware(testEdges);
        //Assert
        assertEquals(resultEdges.size(), result.size());
        assertEquals(result, resultEdges);
    }
}
//package pg.otppassthrough.services;
//
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.context.SpringBootTest;
//import org.springframework.core.io.ResourceLoader;
//import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
//import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;
//import tools.jackson.databind.ObjectMapper;
//
//import java.io.IOException;
//import java.util.ArrayList;
//import java.util.List;
//
//import static org.junit.jupiter.api.Assertions.assertEquals;
//
//@SpringBootTest
//public class PlanConnectionEdgeMiddlewareTest {
//    private List<PlanEdge> testEdges;
//    private List<PlanEdge> resultEdges;
//
//    @Autowired
//    ResourceLoader resourceLoader;
//    @Autowired
//    PlanConnectionMiddleware planConnectionMiddleware;
//
//    @BeforeEach
//    public void init() throws IOException {
//        var resource = resourceLoader.getResource("classpath:data/middleware/edge/data.json").getFile();
//        ObjectMapper mapper = new ObjectMapper();
//        var obj = mapper.readValue(resource, PlanConnection.class);
//        testEdges = obj.edges();
//        resource = resourceLoader.getResource("classpath:data/middleware/edge/expected.json").getFile();
//        mapper = new ObjectMapper();
//        obj = mapper.readValue(resource, PlanConnection.class);
//        resultEdges = obj.edges();
//    }
//
//
//    @Test
//    void edgeMiddlewareShouldReturnResultEdges(){
//        //Act
//        List<PlanEdge> result = new ArrayList<>();
//        for (PlanEdge e : testEdges){
//            PlanEdge nEdge = planConnectionMiddleware.edgeMiddleware(e);
//            if(nEdge != null){
//                result.add(planConnectionMiddleware.edgeMiddleware(e));
//            }
//        }
//        assertEquals(resultEdges.size(), result.size());
//        assertEquals(resultEdges, result);
//    }
//
//}

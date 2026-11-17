package pg.otppassthrough.utils;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ResourceLoader;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnection;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

@SpringBootTest
public class IdGeneratorTest {
    private List<PlanEdge> testEdges;

    @Autowired
    ResourceLoader resourceLoader;

    //TODO ADD TEST TO IdGenerator
    @Test
    public void sameEdgesWithStartAndEndTimeChangedShouldBeEqual() throws IOException {
        //Arrange
        var resource = resourceLoader.getResource("classpath:test-data/utils/dataset1.json").getFile();
        ObjectMapper mapper = new ObjectMapper();
        var obj = mapper.readValue(resource, PlanConnection.class);
        testEdges = obj.edges();
        //Act
        String hash1 = IdProvider.generateId(testEdges.get(0));
        String hash2 = IdProvider.generateId(testEdges.get(1));
        //Assert
        assertEquals(hash1, hash2);
    }

    @Test
    public void sameEdgesWithSingleDifferenceOnLegScheduleTimeShouldNotBeEqual() throws Exception{
        //Arrange
        var resource = resourceLoader.getResource("classpath:test-data/utils/dataset2.json").getFile();
        ObjectMapper mapper = new ObjectMapper();
        var obj = mapper.readValue(resource, PlanConnection.class);
        testEdges = obj.edges();
        //Act
        String hash1 = IdProvider.generateId(testEdges.get(0));
        String hash2 = IdProvider.generateId(testEdges.get(1));
        //Assert
        assertNotEquals(hash1, hash2);
    }

}

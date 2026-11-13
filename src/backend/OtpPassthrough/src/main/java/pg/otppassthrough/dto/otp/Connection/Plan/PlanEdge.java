package pg.otppassthrough.dto.otp.Connection.Plan;

import org.apache.commons.codec.digest.DigestUtils;
import pg.otppassthrough.dto.otp.Connection.Itinerary;
import pg.otppassthrough.dto.otp.Connection.Leg;

import java.util.Base64;
import java.util.List;
import java.time.OffsetDateTime;
import java.util.ArrayList;

//public record PlanEdge(String cursor, Itinerary node) {}
public record PlanEdge(Itinerary node) {


    public PlanEdge withId(){
        String id = Base64.getEncoder().encodeToString(DigestUtils.sha256(node.start().toString())) + Base64.getEncoder().encodeToString(DigestUtils.sha256(node.end().toString()));
        return new PlanEdge(new Itinerary(id, node.start(), node.end(), node.legs()));
    }

    public PlanEdge withStart(OffsetDateTime start) {
        return new PlanEdge(
                new Itinerary(this.node.id(),start, this.node.end(), new ArrayList<>(this.node.legs()))
        );
    }
    public PlanEdge withEnd(OffsetDateTime end) {
        return new PlanEdge(
                new Itinerary(this.node.id(), this.node.start(), end, new ArrayList<>(this.node.legs()))
        );
    }
    public PlanEdge withLegs(List<Leg> legs) {
        return new PlanEdge(
                new Itinerary(this.node.id(), this.node.start(), this.node.end(), legs)
        );
    }

}


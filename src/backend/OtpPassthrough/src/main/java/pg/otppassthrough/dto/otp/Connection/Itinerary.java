package pg.otppassthrough.dto.otp.Connection;

import java.time.OffsetDateTime;
import java.util.List;

public record Itinerary(String id, OffsetDateTime start, OffsetDateTime end, List<Leg> legs){

}
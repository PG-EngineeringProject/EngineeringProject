package pg.otppassthrough.dto.otp.Connection;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

//public record Itinerary(float accessibilityScore, boolean arrivedAtDestinationWithRentedBicycle,
//                        long duration, float elevationGained, float elevationLost,
//                        LocalDateTime end, Collection<Leg> legs, int numberOfTransfers,
//                        LocalDateTime start, Collection<SystemNotice> systemNotice,
//                        long waitingTime, float walkDistance, long walkTime) {
//}
public record Itinerary(String id, OffsetDateTime start, OffsetDateTime end, List<Leg> legs){

}
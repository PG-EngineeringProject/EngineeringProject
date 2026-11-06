package pg.otppassthrough.dto.otp.Connection.Plan;

import pg.otppassthrough.dto.otp.Connection.Input.PlanLabeledLocationInput;
import pg.otppassthrough.dto.otp.Connection.Input.PlanViaLocationInput;
import pg.otppassthrough.dto.otp.Connection.RoutingError;

import java.time.OffsetDateTime;
import java.util.Collection;

//public record PlanConnection(Collection<PlanEdge> edges, PlanPageInfo pageInfo,
//                             Collection<RoutingError> routingErrors, OffsetDateTime searchDateTime,
//                             Collection<PlanViaLocationInput> via, PlanLabeledLocationInput origin,
//                             PlanLabeledLocationInput destination) {
//}
public record PlanConnection(Collection<PlanEdge> edges, PlanPageInfo pageInfo) {}
package pg.otppassthrough.dto.otp.Connection.Plan;

import java.util.List;
//public record PlanConnection(Collection<PlanEdge> edges, PlanPageInfo pageInfo,
//                             Collection<RoutingError> routingErrors, OffsetDateTime searchDateTime,
//                             Collection<PlanViaLocationInput> via, PlanLabeledLocationInput origin,
//                             PlanLabeledLocationInput destination) {
//}
public record PlanConnection(List<PlanEdge> edges, PlanPageInfo pageInfo) {}
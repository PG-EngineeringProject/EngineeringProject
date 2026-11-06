package pg.otppassthrough.dto.otp.Connection.Plan;

import pg.otppassthrough.dto.models.ConnectionStopDto;

public record PlanConnectionPage(ConnectionStopDto origin, ConnectionStopDto destination, String after, int first) {
}

package pg.otppassthrough.dto.otp.Connection.Input;

import java.time.OffsetDateTime;

public record PlanDateTimeInput(OffsetDateTime earliestDeparture) {
}

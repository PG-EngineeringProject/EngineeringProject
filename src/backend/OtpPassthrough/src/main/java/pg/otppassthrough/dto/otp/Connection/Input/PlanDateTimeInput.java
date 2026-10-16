package pg.otppassthrough.dto.otp.Connection.Input;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;

public record PlanDateTimeInput(OffsetDateTime earliestDeparture) {
}

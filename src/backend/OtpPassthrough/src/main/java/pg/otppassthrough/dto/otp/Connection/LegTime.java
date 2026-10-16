package pg.otppassthrough.dto.otp.Connection;

import java.time.OffsetDateTime;

public record LegTime(RealTimeEstimate estimated, OffsetDateTime scheduledTime) {
}

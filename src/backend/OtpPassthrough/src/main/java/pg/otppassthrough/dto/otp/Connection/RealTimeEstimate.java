package pg.otppassthrough.dto.otp.Connection;

import java.time.Duration;
import java.time.OffsetDateTime;

public record RealTimeEstimate(Duration delay, OffsetDateTime time) { }


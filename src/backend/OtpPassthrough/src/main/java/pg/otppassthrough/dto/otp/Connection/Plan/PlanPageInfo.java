package pg.otppassthrough.dto.otp.Connection.Plan;

import java.time.Duration;

public record PlanPageInfo(String endCursor, boolean hasNextPage, boolean hasPreviousPage,
                           Duration searchWindowUsed, String startCursor) {
}

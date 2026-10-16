package pg.otppassthrough.dto.otp.Connection;

import java.util.Collection;

public record Alert(Collection<OffsetDatatimeRange> activityPeriods, AlertCauseType alertCause, String alertDescriptionText) {
}

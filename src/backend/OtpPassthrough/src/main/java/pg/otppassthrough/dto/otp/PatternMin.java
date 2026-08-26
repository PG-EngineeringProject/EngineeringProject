package pg.otppassthrough.dto.otp;

public record PatternMin(
        String code,
        String directionId,
        String name,
        String headsign
) {
}

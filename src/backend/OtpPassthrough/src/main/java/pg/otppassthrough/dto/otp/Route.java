package pg.otppassthrough.dto.otp;

public record Route(
        String gtfsId,
        String mode,
        String shortName
) {
}

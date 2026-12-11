package pg.otppassthrough.dto.otp;

public record Agency(
        String gtfsId,
        String lang,
        String name,
        String phone,
        String timezone,
        String url
) {
}

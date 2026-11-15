package pg.otppassthrough.dto.otp;

public record StopPersist(String gtfsId,
                          String id,
                          String code,
                          String name,
                          float lat,
                          float lon) {
}

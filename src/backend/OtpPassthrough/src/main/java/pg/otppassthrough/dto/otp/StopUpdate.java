package pg.otppassthrough.dto.otp;
import java.util.List;
public record StopUpdate(String lastUpdate, List<Stop> stops) {
}

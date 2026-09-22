package pg.otppassthrough.dto.otp.StopDepartures;

import pg.otppassthrough.dto.models.Page;
import pg.otppassthrough.dto.otp.Stop;

import java.util.Collection;

public record PaginatedStops(Collection<Stop> stops, Page page) {
}

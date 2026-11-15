package pg.otppassthrough.dto.models;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;

public record ConnectionDto(OffsetDateTime earliestDeparture, ConnectionStopDto origin, ConnectionStopDto destination, Integer first, String searchWindow) {
}

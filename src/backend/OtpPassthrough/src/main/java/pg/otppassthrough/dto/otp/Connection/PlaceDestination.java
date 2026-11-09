package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.StopMin;

import java.time.OffsetDateTime;

public record PlaceDestination(String name, StopMin stop, float lat, float lon, LegTime arrival) {

    public PlaceDestination withArrivalTime(OffsetDateTime nTime) {
        LegTime a = new LegTime(arrival.estimated(),nTime);
        return new PlaceDestination(
                this.name,
                this.stop,
                this.lat,
                this.lon,
                a);
    }
}

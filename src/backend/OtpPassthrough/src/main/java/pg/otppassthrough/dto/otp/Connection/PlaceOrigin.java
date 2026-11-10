package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.StopMin;

import java.time.OffsetDateTime;

public record PlaceOrigin(String gtfsId, StopMin stop, String name, float lat, float lon, LegTime departure) {

    public PlaceOrigin withDepartureEstimated(OffsetDateTime departureTime, long delay) {
        LegTime d = departure.withEstimated(departureTime, delay);
        return new PlaceOrigin(
                this.gtfsId,
                this.stop,
                this.name,
                this.lat,
                this.lon,
                d
        );
    }
    public PlaceOrigin withDepartureScheduled(OffsetDateTime departureTime) {
        LegTime d = new LegTime(departure.estimated(),departureTime);
        return new PlaceOrigin(
                this.gtfsId,
                this.stop,
                this.name,
                this.lat,
                this.lon,
                d
        );
    }
    public PlaceOrigin withName(String name){
        return new PlaceOrigin(
                this.gtfsId,
                this.stop,
                name,
                this.lat,
                this.lon,
                this.departure
        );
    }

}

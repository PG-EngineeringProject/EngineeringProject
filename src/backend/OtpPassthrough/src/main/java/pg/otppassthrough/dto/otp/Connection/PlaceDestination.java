package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.StopMin;

import java.time.OffsetDateTime;

public record PlaceDestination(String name, StopMin stop, float lat, float lon, LegTime arrival) {

    public PlaceDestination withArrivalScheduled(OffsetDateTime nTime) {
        LegTime a = new LegTime(arrival.estimated(), nTime);
        return new PlaceDestination(
                this.name,
                this.stop,
                this.lat,
                this.lon,
                a);
    }

   public PlaceDestination withArrivalEstimated(OffsetDateTime nTime, long delay){
        LegTime a = arrival.withEstimated(nTime, delay);
        return new PlaceDestination(
               this.name,
               this.stop,
               this.lat,
               this.lon,
               a);
   }

   public PlaceDestination withName(String nName){
        return new PlaceDestination(
                nName,
                stop,
                lat,
                lon,
                arrival
        );
   }

}

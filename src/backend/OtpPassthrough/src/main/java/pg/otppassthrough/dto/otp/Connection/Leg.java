package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.Agency;
import pg.otppassthrough.dto.otp.Geometry;
import pg.otppassthrough.dto.otp.Route;

import java.time.OffsetDateTime;
import java.util.Collection;

//public record Leg(float accessibilityScore, Agency agency, Collection<Alert> alerts,
//                  Collection<Leg> nextLegs, Collection<Leg> previousLegs, LegTime start,
//                  Collection<StopCall> stopCalls
//) {}
public record Leg(Mode mode, PlaceOrigin from, PlaceDestination to, Route route, Geometry legGeometry, Trip trip){

    public Leg withDepartureEstimated(OffsetDateTime nTime, long delay) {
        PlaceOrigin nFrom = this.from.withDepartureTime(nTime, delay);
        return new Leg(mode, nFrom, to, route, legGeometry, trip);
    }
    public Leg withArrivalEstimated(OffsetDateTime nTime, long delay) {
        PlaceDestination nTo = this.to.withArrivalTime(nTime, delay);
        return new Leg(mode, from, nTo, route, legGeometry, trip);
    }

    public Leg withDepartureScheduled(OffsetDateTime nTime) {
        PlaceOrigin nFrom = this.from.withDepartureScheduled(nTime);
        return new Leg(mode, nFrom, to, route, legGeometry, trip);
    }
    public Leg withArrivalScheduled(OffsetDateTime nTime) {
        PlaceDestination nTo = this.to.withArrivalTime(nTime);
        return new Leg(mode, from, nTo, route, legGeometry, trip);
    }

}
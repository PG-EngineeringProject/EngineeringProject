package pg.otppassthrough.dto.otp.Connection;
import pg.otppassthrough.dto.otp.Geometry;
import pg.otppassthrough.dto.otp.Route;

import java.time.OffsetDateTime;

public record Leg(Mode mode, PlaceOrigin from, PlaceDestination to, Route route, Geometry legGeometry, Trip trip){

    public Leg withDepartureEstimated(OffsetDateTime nTime, long delay) {
        PlaceOrigin nFrom = this.from.withDepartureEstimated(nTime, delay);
        return new Leg(mode, nFrom, to, route, legGeometry, trip);
    }

    public Leg withArrivalEstimated(OffsetDateTime nTime, long delay) {
        PlaceDestination nTo = this.to.withArrivalEstimated(nTime, delay);
        return new Leg(mode, from, nTo, route, legGeometry, trip);
    }

    public Leg withDepartureScheduled(OffsetDateTime nTime) {
        PlaceOrigin nFrom = this.from.withDepartureScheduled(nTime);
        return new Leg(mode, nFrom, to, route, legGeometry, trip);
    }

    public Leg withArrivalScheduled(OffsetDateTime nTime) {
        PlaceDestination nTo = this.to.withArrivalScheduled(nTime);
        return new Leg(mode, from, nTo, route, legGeometry, trip);
    }

    public Leg withFromName(String name){
        PlaceOrigin nFrom = from.withName(name);
        return new Leg(mode, nFrom, to, route, legGeometry, trip);
    }

    public Leg withToName(String name){
        PlaceDestination nTo = to.withName(name);
        return new Leg(mode, from, nTo, route, legGeometry, trip);
    }



}
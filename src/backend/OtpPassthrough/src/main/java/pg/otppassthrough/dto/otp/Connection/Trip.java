package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.Geometry;

import java.util.Collection;

//public record Trip(CarsAllowed carsAllowed, String gtfsId, String id, boolean isReplacement,
//                   boolean replacementsExist, Route route, String semanticHash) {
//}
public record Trip(String gtfsId, Geometry tripGeometry, Collection<StopConnection> stops){}
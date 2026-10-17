package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.Agency;
import pg.otppassthrough.dto.otp.Geometry;
import pg.otppassthrough.dto.otp.Route;

import java.util.Collection;

//public record Leg(float accessibilityScore, Agency agency, Collection<Alert> alerts,
//                  Collection<Leg> nextLegs, Collection<Leg> previousLegs, LegTime start,
//                  Collection<StopCall> stopCalls
//) {}
public record Leg(Mode mode, PlaceOrigin from, PlaceDestination to, Route route, Geometry legGeometry, Trip trip){}
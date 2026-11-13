package pg.otppassthrough.utils;

import org.apache.commons.codec.digest.DigestUtils;
import pg.otppassthrough.dto.otp.Connection.Itinerary;
import pg.otppassthrough.dto.otp.Connection.Leg;

import java.util.Arrays;
import java.util.Base64;
import java.util.List;

public class ItineraryPrototype {
    public static Itinerary copyWithId(Itinerary itinerary) {
        if(itinerary == null){
            return null;
        }
        String id = Base64.getEncoder().encodeToString(DigestUtils.sha256(itinerary.start().toString())) + Base64.getEncoder().encodeToString(DigestUtils.sha256(itinerary.end().toString()));
        return new Itinerary(id, itinerary.start(), itinerary.end(), itinerary.legs());
    }

    public static Itinerary copyWithLegs(Itinerary itinerary, List<Leg> legs) {
        if(itinerary == null){
            return null;
        }
        return new Itinerary(itinerary.id(), itinerary.start(), itinerary.end(), legs);
    }

}

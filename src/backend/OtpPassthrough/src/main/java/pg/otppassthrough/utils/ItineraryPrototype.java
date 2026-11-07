package pg.otppassthrough.utils;

import org.apache.commons.codec.digest.DigestUtils;
import pg.otppassthrough.dto.otp.Connection.Itinerary;

import java.util.Arrays;
import java.util.Base64;

public class ItineraryPrototype {
    public static Itinerary copyWithId(Itinerary itinerary) {
        if(itinerary == null){
            return null;
        }
        String id = Base64.getEncoder().encodeToString(DigestUtils.sha256(itinerary.start().toString())) + Base64.getEncoder().encodeToString(DigestUtils.sha256(itinerary.end().toString()));
        return new Itinerary(id, itinerary.start(), itinerary.end(), itinerary.legs());
    }
}

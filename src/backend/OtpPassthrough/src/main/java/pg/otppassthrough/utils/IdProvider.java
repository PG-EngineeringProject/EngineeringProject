package pg.otppassthrough.utils;

import org.apache.commons.codec.digest.DigestUtils;
import pg.otppassthrough.dto.otp.Connection.Leg;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEdge;

import java.util.Arrays;
import java.util.Base64;

public class IdProvider {

    public static String generateId(PlanEdge edge){
        StringBuilder result = new StringBuilder();
        for(Leg leg : edge.node().legs()){
            //1 Each node has immutable leg's mode and scheduleTime
            String mode = leg.mode().toString();
            if(!Arrays.asList("WALK","BICYCLE").contains(leg.mode().name())){ //In case of BUS or TRAM -> BUS199, TRAM6
                mode = mode + leg.route().shortName();
            }
            //Schedule time is not a realtime data, therefore it should be const
            String legCode = mode + TimeUtil.truncate(leg.from().departure().scheduledTime());
            result.append(Base64.getEncoder().encodeToString(DigestUtils.sha256(legCode)));
        }
        return Base64.getEncoder().encodeToString(DigestUtils.sha256(result.toString()));
    }
}

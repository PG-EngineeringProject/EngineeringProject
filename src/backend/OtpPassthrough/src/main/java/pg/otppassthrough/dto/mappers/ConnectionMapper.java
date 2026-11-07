package pg.otppassthrough.dto.mappers;

import io.lettuce.core.KeyValue;
import pg.otppassthrough.dto.otp.Connection.Input.*;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnectionRequest;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanDirectMode;
import pg.otppassthrough.dto.otp.Connection.TransitMode;

import java.time.OffsetDateTime;
import java.util.Arrays;

import java.util.HashMap;
import java.util.Map;
import java.util.List;


public class ConnectionMapper {
    public static Map<String, Object> toQueryArguments(PlanConnectionRequest connection, List<KeyValue<String,String>> originPos, List<KeyValue<String,String>> destinationPos){
        PlanDateTimeInput dateTime = new PlanDateTimeInput(connection.getEarliestDeparture());

        PlanLabeledLocationInput destination = new PlanLabeledLocationInput(new PlanLocationInput(
                new PlanCoordinateInput(Float.parseFloat(destinationPos.getFirst().getValue()), Float.parseFloat(destinationPos.get(1).getValue()))
        ));
        PlanLabeledLocationInput origin = new PlanLabeledLocationInput(new PlanLocationInput(
                new PlanCoordinateInput(Float.parseFloat(originPos.getFirst().getValue()), Float.parseFloat(originPos.get(1).getValue()))
        ));

        PlanModesInput modes = new PlanModesInput(
                Arrays.asList(PlanDirectMode.WALK, PlanDirectMode.BICYCLE_RENTAL), //direct
                new PlanTransitModesInput( //transit
                        Arrays.asList(
                                new PlanTransitModePreferenceInput(TransitMode.BUS),
                                new PlanTransitModePreferenceInput(TransitMode.TRAM)
                                )
                )
        );
        Map<String, Object> args = new HashMap<>();
        args.put("origin", origin);
        args.put("destination", destination);
        args.put("modes", modes);
        args.put("first", connection.getFirst());

        String searchWindow = connection.getSearchWindow();
        if(searchWindow != null){
            args.put("searchWindow", searchWindow);
        }
        if (dateTime.earliestDeparture() != null){
            args.put("dateTime", dateTime);
        }
        String after = connection.getAfter();
        if(after!= null){
            args.put("after", after);
        }

        return args;
    }

}

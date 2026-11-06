package pg.otppassthrough.dto.mappers;

import graphql.com.google.common.collect.Lists;
import pg.otppassthrough.dto.models.ConnectionDto;
import pg.otppassthrough.dto.otp.Connection.Input.*;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanConnectionPage;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanDirectMode;
import pg.otppassthrough.dto.otp.Connection.TransitMode;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.List;


public class ConnectionMapper {
    public static Map<String, Object> toQueryArguments(ConnectionDto connection){
        Map<String,Object> arguments = new HashMap<>();
        PlanDateTimeInput dateTime = new PlanDateTimeInput(connection.earliestDeparture());
        PlanLabeledLocationInput destination = new PlanLabeledLocationInput(new PlanLocationInput(
                new PlanCoordinateInput(connection.destination().lat(), connection.destination().lon())
        ));
        PlanLabeledLocationInput origin = new PlanLabeledLocationInput(new PlanLocationInput(
                new PlanCoordinateInput(connection.origin().lat(), connection.origin().lon())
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
        Duration duration = Duration.ofHours(10);
        return Map.of(
                "dateTime", dateTime,
                "destination", destination,
                "modes", modes,
                "origin", origin,
                "searchWindow", connection.searchWindow(),
                "first", connection.first()
        );
    }

    public static Map<String, Object> toQueryArguments(PlanConnectionPage page){
        Map<String,Object> arguments = new HashMap<>();
        int first = 5;
        PlanLabeledLocationInput destination = new PlanLabeledLocationInput(new PlanLocationInput(
                new PlanCoordinateInput(page.destination().lat(), page.destination().lon())
        ));
        PlanLabeledLocationInput origin = new PlanLabeledLocationInput(new PlanLocationInput(
                new PlanCoordinateInput(page.origin().lat(), page.origin().lon())
        ));
        return Map.of(
                "origin", origin,
                "destination", destination,
                "after", page.after(),
                "first", first
        );
    }

}

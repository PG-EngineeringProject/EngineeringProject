package pg.otppassthrough.services;
import org.springframework.graphql.client.GraphQlClient;
import org.springframework.stereotype.Service;
import pg.otppassthrough.dto.otp.Stop;
import pg.otppassthrough.dto.otp.StopDepartures.StopDeparturesWithoutPattern;
import pg.otppassthrough.dto.otp.StopDepartures.StopExtractedDepartures;
import pg.otppassthrough.exceptions.DeparturesEmptyException;

import java.time.LocalTime;

import java.util.Collection;
import java.util.List;
@Service
public class DeparturesService {
    ///
    /// @param realTimeDeparture - Time of bus arrival to specific stop. Value measures amount of seconds elapsed from hour 0:00.
    /// realTimeDeparture {0, 86_400}
    ///
    public String getArrivalTime(int realTimeDeparture){
        if(realTimeDeparture <= 0) throw new RuntimeException("Arrival time could not be determined");
        LocalTime now = LocalTime.now(); //12:21
        int diffSeconds = realTimeDeparture - now.toSecondOfDay(); //In how many sec from now the bus arrives
        if (diffSeconds < 0){ //Edge case of 00:00
            diffSeconds = 86400 + diffSeconds;
        }
        if (diffSeconds < 60) return "<1 min"; //Bus arrives in less than one minute
        int rounding = (diffSeconds % 60 > 30) ? 1 : 0;
        int minutes = (diffSeconds/60 + rounding);

        if(minutes >= 60){
            int hour = (now.getHour() + (minutes/60)) % 24;
            int min = (now.getMinute() + (minutes%60));
            int additionalHour = 0;
            if(min >= 60){
                additionalHour = 1;
                min = min%60;
            }
            hour = (hour+additionalHour)%24;
            String resHour = hour < 10 ? "0"+hour : String.valueOf(hour);
            String resMin = min < 10 ? "0"+min : String.valueOf(min);
            return resHour + ":" + resMin;
        }
        return minutes + " min";
    }
//1:12312312341234_100_01
    public String extractTripId(String trip_id){
        String[] gtfsParts = trip_id.split(":");
        if(gtfsParts.length != 2) throw new RuntimeException("Error during trip_id extraction");
        String[] tripIdParts = gtfsParts[1].split("_");
        if(tripIdParts.length != 3) throw new RuntimeException("Error during trip_id extraction");
        return tripIdParts[0];
    }

    public List<StopExtractedDepartures> getExtractedDepartures(StopDeparturesWithoutPattern departures){

        if(departures.stoptimesWithoutPatterns().isEmpty()) throw new DeparturesEmptyException("There are no incoming departures");
        List<StopExtractedDepartures> extractedDepartures = departures
                .stoptimesWithoutPatterns()
                .stream()
                .map(departure -> {
                     return new StopExtractedDepartures(extractTripId(
                            departure.trip().gtfsId()),
                            departures.code(),
                            departure.trip()
                                    .route()
                                    .shortName(),
                            departure.headsign(),
                            departure.trip().route().mode(),
                            getArrivalTime(departure.realtimeDeparture())
                    );
                })
                .toList();
        if(extractedDepartures.isEmpty()) throw new RuntimeException();
        return extractedDepartures;
    }



}

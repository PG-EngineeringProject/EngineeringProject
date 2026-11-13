package pg.otppassthrough.dto.otp.Connection.Plan;

import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;

@Builder
@Getter
public class PlanConnectionRequest{
    @NotNull
    private String originName;
    @NotNull
    private String destinationName;
    @NotNull
    private int first;

    private OffsetDateTime earliestDeparture;
    private String searchWindow;
    private String after;


}

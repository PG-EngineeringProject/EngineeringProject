package pg.otppassthrough.dto.otp.Connection.Input;

import pg.otppassthrough.dto.otp.Connection.Plan.PlanAccessMode;
import pg.otppassthrough.dto.otp.Connection.Plan.PlanEgressMode;

import java.util.Collection;

public record PlanTransitModesInput(Collection<PlanTransitModePreferenceInput> transit) {
}

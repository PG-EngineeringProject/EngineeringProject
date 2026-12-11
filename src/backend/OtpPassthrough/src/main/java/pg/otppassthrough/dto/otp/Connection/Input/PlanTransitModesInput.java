package pg.otppassthrough.dto.otp.Connection.Input;

import java.util.Collection;

public record PlanTransitModesInput(Collection<PlanTransitModePreferenceInput> transit) {
}

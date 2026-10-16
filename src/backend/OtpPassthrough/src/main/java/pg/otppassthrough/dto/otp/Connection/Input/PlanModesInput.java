package pg.otppassthrough.dto.otp.Connection.Input;

import pg.otppassthrough.dto.otp.Connection.Plan.PlanDirectMode;

import java.util.Collection;

public record PlanModesInput(Collection<PlanDirectMode> direct, PlanTransitModesInput transit) {
}

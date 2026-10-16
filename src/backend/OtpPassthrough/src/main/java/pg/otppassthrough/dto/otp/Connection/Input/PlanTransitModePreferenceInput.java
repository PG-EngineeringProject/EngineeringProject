package pg.otppassthrough.dto.otp.Connection.Input;

import pg.otppassthrough.dto.otp.Connection.TransitMode;
//Additional param [TransitModePreferenceCostInput cost]
public record PlanTransitModePreferenceInput(TransitMode mode) {
}

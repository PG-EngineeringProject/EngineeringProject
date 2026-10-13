package pg.otppassthrough.dto.otp.Connection;

import pg.otppassthrough.dto.otp.Connection.Input.InputField;

public record RoutingError(RoutingErrorCode code, String description, InputField inputField) {
}

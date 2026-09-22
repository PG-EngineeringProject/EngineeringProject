package pg.otppassthrough.dto.otp.StopDepartures;

public record StopExtractedDepartures(
        String shortTripId,
        String stopCode, //199
        String route,
        String headSign, //Oliwa PKP 04
        String mode, //BUS
        String arrivesIn //7min
) {
}

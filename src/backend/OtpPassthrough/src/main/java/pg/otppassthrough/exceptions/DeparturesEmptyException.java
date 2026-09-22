package pg.otppassthrough.exceptions;

public class DeparturesEmptyException extends RuntimeException {
    public DeparturesEmptyException(String message) {
        super(message);
    }
}

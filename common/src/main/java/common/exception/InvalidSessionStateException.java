package common.exception;

public class InvalidSessionStateException extends RuntimeException {
    public InvalidSessionStateException(String message) {
        super(message);
    }
    
    public InvalidSessionStateException(String message, Throwable cause) {
        super(message, cause);
    }
}

package common.exception;

public class ScenarioNotFoundException extends RuntimeException {
    public ScenarioNotFoundException(String message) {
        super(message);
    }
    
    public ScenarioNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}

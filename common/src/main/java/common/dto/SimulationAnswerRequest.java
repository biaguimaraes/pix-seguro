package common.dto;

import jakarta.validation.constraints.NotNull;

public class SimulationAnswerRequest {
    
    @NotNull(message = "Session ID is required")
    private Long sessionId;
    
    private String userAction;
    private Integer selectedOptionIndex;

    // Constructors
    public SimulationAnswerRequest() {}

    public SimulationAnswerRequest(Long sessionId, String userAction) {
        this.sessionId = sessionId;
        this.userAction = userAction;
    }

    public SimulationAnswerRequest(Long sessionId, Integer selectedOptionIndex) {
        this.sessionId = sessionId;
        this.selectedOptionIndex = selectedOptionIndex;
    }

    // Getters and Setters
    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }

    public String getUserAction() {
        return userAction;
    }

    public void setUserAction(String userAction) {
        this.userAction = userAction;
    }

    public Integer getSelectedOptionIndex() {
        return selectedOptionIndex;
    }

    public void setSelectedOptionIndex(Integer selectedOptionIndex) {
        this.selectedOptionIndex = selectedOptionIndex;
    }
}

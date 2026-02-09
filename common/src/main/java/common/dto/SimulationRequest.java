package common.dto;

import jakarta.validation.constraints.NotBlank;

public class SimulationRequest {
    
    @NotBlank(message = "User ID is required")
    private String userId;
    
    private String difficultyLevel;
    private String fraudType;

    // Constructors
    public SimulationRequest() {}

    public SimulationRequest(String userId) {
        this.userId = userId;
    }

    // Getters and Setters
    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(String difficultyLevel) {
        this.difficultyLevel = difficultyLevel;
    }

    public String getFraudType() {
        return fraudType;
    }

    public void setFraudType(String fraudType) {
        this.fraudType = fraudType;
    }
}

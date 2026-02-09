package com.pixseguro.simulator.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Entity
@Table(name = "simulation_sessions")
public class SimulationSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(name = "user_id", nullable = false)
    private String userId;

    @NotNull
    @Column(name = "scenario_id", nullable = false)
    private Long scenarioId;

    @Column(name = "user_action")
    private String userAction;

    @Column(name = "selected_option_index")
    private Integer selectedOptionIndex;

    @Column(name = "is_correct")
    private Boolean isCorrect;

    @Min(0)
    @Max(100)
    @Column(name = "score")
    private Integer score;

    @Column(name = "time_taken_seconds")
    private Integer timeTakenSeconds;

    @Enumerated(EnumType.STRING)
    @Column(name = "session_status", nullable = false)
    private SessionStatus sessionStatus;

    @Column(name = "started_at", nullable = false)
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "feedback_given")
    private Boolean feedbackGiven = false;

    @Column(name = "user_feedback", columnDefinition = "TEXT")
    private String userFeedback;

    @Min(1)
    @Max(5)
    @Column(name = "difficulty_rating")
    private Integer difficultyRating;

    @Min(1)
    @Max(5)
    @Column(name = "usefulness_rating")
    private Integer usefulnessRating;

    // Constructors
    public SimulationSession() {
        this.startedAt = LocalDateTime.now();
        this.sessionStatus = SessionStatus.IN_PROGRESS;
    }

    public SimulationSession(String userId, Long scenarioId) {
        this();
        this.userId = userId;
        this.scenarioId = scenarioId;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public Long getScenarioId() {
        return scenarioId;
    }

    public void setScenarioId(Long scenarioId) {
        this.scenarioId = scenarioId;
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

    public Boolean getIsCorrect() {
        return isCorrect;
    }

    public void setIsCorrect(Boolean isCorrect) {
        this.isCorrect = isCorrect;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public Integer getTimeTakenSeconds() {
        return timeTakenSeconds;
    }

    public void setTimeTakenSeconds(Integer timeTakenSeconds) {
        this.timeTakenSeconds = timeTakenSeconds;
    }

    public SessionStatus getSessionStatus() {
        return sessionStatus;
    }

    public void setSessionStatus(SessionStatus sessionStatus) {
        this.sessionStatus = sessionStatus;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public Boolean getFeedbackGiven() {
        return feedbackGiven;
    }

    public void setFeedbackGiven(Boolean feedbackGiven) {
        this.feedbackGiven = feedbackGiven;
    }

    public String getUserFeedback() {
        return userFeedback;
    }

    public void setUserFeedback(String userFeedback) {
        this.userFeedback = userFeedback;
    }

    public Integer getDifficultyRating() {
        return difficultyRating;
    }

    public void setDifficultyRating(Integer difficultyRating) {
        this.difficultyRating = difficultyRating;
    }

    public Integer getUsefulnessRating() {
        return usefulnessRating;
    }

    public void setUsefulnessRating(Integer usefulnessRating) {
        this.usefulnessRating = usefulnessRating;
    }

    // Helper methods
    public void complete() {
        this.sessionStatus = SessionStatus.COMPLETED;
        this.completedAt = LocalDateTime.now();
        
        if (this.startedAt != null && this.completedAt != null) {
            this.timeTakenSeconds = (int) java.time.Duration.between(this.startedAt, this.completedAt).getSeconds();
        }
    }

    public void abandon() {
        this.sessionStatus = SessionStatus.ABANDONED;
        this.completedAt = LocalDateTime.now();
    }

    // Enums
    public enum SessionStatus {
        IN_PROGRESS,
        COMPLETED,
        ABANDONED,
        EXPIRED
    }
}

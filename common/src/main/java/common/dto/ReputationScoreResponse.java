package common.dto;

import common.enums.RiskLevel;

public class ReputationScoreResponse {

    private String recipientId;
    private Integer score;
    private RiskLevel riskLevel;
    private String message;
    private Boolean isVerifiedSeller;
    private Integer totalTransactions;
    private Integer reportCount;

    // Constructors
    public ReputationScoreResponse() {}

    public ReputationScoreResponse(String recipientId, Integer score, RiskLevel riskLevel) {
        this.recipientId = recipientId;
        this.score = score;
        this.riskLevel = riskLevel;
    }

    // Getters and Setters
    public String getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(String recipientId) {
        this.recipientId = recipientId;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public RiskLevel getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(RiskLevel riskLevel) {
        this.riskLevel = riskLevel;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Boolean getIsVerifiedSeller() {
        return isVerifiedSeller;
    }

    public void setIsVerifiedSeller(Boolean isVerifiedSeller) {
        this.isVerifiedSeller = isVerifiedSeller;
    }

    public Integer getTotalTransactions() {
        return totalTransactions;
    }

    public void setTotalTransactions(Integer totalTransactions) {
        this.totalTransactions = totalTransactions;
    }

    public Integer getReportCount() {
        return reportCount;
    }

    public void setReportCount(Integer reportCount) {
        this.reportCount = reportCount;
    }
}

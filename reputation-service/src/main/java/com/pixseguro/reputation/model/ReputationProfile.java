package com.pixseguro.reputation.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "reputation_profiles")
public class ReputationProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(name = "user_id", nullable = false, unique = true)
    private String userId;

    @Min(0)
    @Max(100)
    @Column(name = "score", nullable = false)
    private Integer score = 50; // Default score

    @Column(name = "total_transactions")
    private Integer totalTransactions = 0;

    @Column(name = "successful_transactions")
    private Integer successfulTransactions = 0;

    @Column(name = "report_count")
    private Integer reportCount = 0;

    @Column(name = "is_verified_seller")
    private Boolean isVerifiedSeller = false;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "last_transaction_date")
    private LocalDateTime lastTransactionDate;

    @Column(name = "account_age_days")
    private Integer accountAgeDays;

    @Column(name = "positive_feedback_count")
    private Integer positiveFeedbackCount = 0;

    @Column(name = "negative_feedback_count")
    private Integer negativeFeedbackCount = 0;

    // Constructors
    public ReputationProfile() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public ReputationProfile(String userId) {
        this();
        this.userId = userId;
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

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public Integer getTotalTransactions() {
        return totalTransactions;
    }

    public void setTotalTransactions(Integer totalTransactions) {
        this.totalTransactions = totalTransactions;
    }

    public Integer getSuccessfulTransactions() {
        return successfulTransactions;
    }

    public void setSuccessfulTransactions(Integer successfulTransactions) {
        this.successfulTransactions = successfulTransactions;
    }

    public Integer getReportCount() {
        return reportCount;
    }

    public void setReportCount(Integer reportCount) {
        this.reportCount = reportCount;
    }

    public Boolean getIsVerifiedSeller() {
        return isVerifiedSeller;
    }

    public void setIsVerifiedSeller(Boolean isVerifiedSeller) {
        this.isVerifiedSeller = isVerifiedSeller;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getLastTransactionDate() {
        return lastTransactionDate;
    }

    public void setLastTransactionDate(LocalDateTime lastTransactionDate) {
        this.lastTransactionDate = lastTransactionDate;
    }

    public Integer getAccountAgeDays() {
        return accountAgeDays;
    }

    public void setAccountAgeDays(Integer accountAgeDays) {
        this.accountAgeDays = accountAgeDays;
    }

    public Integer getPositiveFeedbackCount() {
        return positiveFeedbackCount;
    }

    public void setPositiveFeedbackCount(Integer positiveFeedbackCount) {
        this.positiveFeedbackCount = positiveFeedbackCount;
    }

    public Integer getNegativeFeedbackCount() {
        return negativeFeedbackCount;
    }

    public void setNegativeFeedbackCount(Integer negativeFeedbackCount) {
        this.negativeFeedbackCount = negativeFeedbackCount;
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Helper methods
    public double getSuccessRate() {
        if (totalTransactions == 0) return 0.0;
        return (double) successfulTransactions / totalTransactions * 100;
    }

    public double getPositiveFeedbackRate() {
        int totalFeedback = positiveFeedbackCount + negativeFeedbackCount;
        if (totalFeedback == 0) return 0.0;
        return (double) positiveFeedbackCount / totalFeedback * 100;
    }
}

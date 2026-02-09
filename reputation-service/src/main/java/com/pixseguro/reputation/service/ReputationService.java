package com.pixseguro.reputation.service;

import com.pixseguro.reputation.model.ReputationProfile;
import com.pixseguro.reputation.repository.ReputationRepository;
import common.dto.ReputationScoreResponse;
import common.enums.RiskLevel;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ReputationService {

    private static final Logger logger = LoggerFactory.getLogger(ReputationService.class);

    @Autowired
    private ReputationRepository reputationRepository;

    @Value("${app.reputation.default-score:50}")
    private Integer defaultScore;

    @Value("${app.reputation.verified-seller-bonus:20}")
    private Integer verifiedSellerBonus;

    @Value("${app.reputation.score-decay-days:30}")
    private Integer scoreDecayDays;

    public ReputationScoreResponse getReputationScore(String userId) {
        logger.info("Getting reputation score for user: {}", userId);

        Optional<ReputationProfile> profileOpt = reputationRepository.findByUserId(userId);
        
        if (profileOpt.isEmpty()) {
            // Create new profile for new user
            ReputationProfile newProfile = createNewProfile(userId);
            return convertToResponse(newProfile);
        }

        ReputationProfile profile = profileOpt.get();
        
        // Update account age
        updateAccountAge(profile);
        
        // Recalculate score based on current data
        int updatedScore = calculateScore(profile);
        profile.setScore(updatedScore);
        
        reputationRepository.save(profile);

        return convertToResponse(profile);
    }

    public ReputationProfile createNewProfile(String userId) {
        logger.info("Creating new reputation profile for user: {}", userId);
        
        ReputationProfile profile = new ReputationProfile(userId);
        profile.setScore(defaultScore);
        profile.setAccountAgeDays(0);
        
        return reputationRepository.save(profile);
    }

    public void updateTransactionStats(String userId, boolean successful) {
        logger.info("Updating transaction stats for user: {} (successful: {})", userId, successful);
        
        ReputationProfile profile = reputationRepository.findByUserId(userId)
                .orElseGet(() -> createNewProfile(userId));

        profile.setTotalTransactions(profile.getTotalTransactions() + 1);
        if (successful) {
            profile.setSuccessfulTransactions(profile.getSuccessfulTransactions() + 1);
        }
        profile.setLastTransactionDate(LocalDateTime.now());

        // Recalculate score
        int newScore = calculateScore(profile);
        profile.setScore(newScore);

        reputationRepository.save(profile);
        logger.info("Updated reputation score for user {} to {}", userId, newScore);
    }

    public void addReport(String userId) {
        logger.info("Adding report for user: {}", userId);
        
        ReputationProfile profile = reputationRepository.findByUserId(userId)
                .orElseGet(() -> createNewProfile(userId));

        profile.setReportCount(profile.getReportCount() + 1);
        profile.setNegativeFeedbackCount(profile.getNegativeFeedbackCount() + 1);

        // Recalculate score (reports significantly impact score)
        int newScore = calculateScore(profile);
        profile.setScore(newScore);

        reputationRepository.save(profile);
        logger.info("Added report for user {}. New score: {}", userId, newScore);
    }

    public void addPositiveFeedback(String userId) {
        logger.info("Adding positive feedback for user: {}", userId);
        
        ReputationProfile profile = reputationRepository.findByUserId(userId)
                .orElseGet(() -> createNewProfile(userId));

        profile.setPositiveFeedbackCount(profile.getPositiveFeedbackCount() + 1);

        // Recalculate score
        int newScore = calculateScore(profile);
        profile.setScore(newScore);

        reputationRepository.save(profile);
        logger.info("Added positive feedback for user {}. New score: {}", userId, newScore);
    }

    public void verifyAsSeller(String userId) {
        logger.info("Verifying user as seller: {}", userId);
        
        ReputationProfile profile = reputationRepository.findByUserId(userId)
                .orElseGet(() -> createNewProfile(userId));

        profile.setIsVerifiedSeller(true);

        // Recalculate score with verification bonus
        int newScore = calculateScore(profile);
        profile.setScore(newScore);

        reputationRepository.save(profile);
        logger.info("Verified user {} as seller. New score: {}", userId, newScore);
    }

    public List<ReputationScoreResponse> getHighRiskUsers() {
        List<ReputationProfile> highRiskProfiles = reputationRepository.findByScoreLessThanEqual(30);
        return highRiskProfiles.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ReputationScoreResponse> getVerifiedSellers() {
        List<ReputationProfile> verifiedSellers = reputationRepository.findByIsVerifiedSellerTrue();
        return verifiedSellers.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private int calculateScore(ReputationProfile profile) {
        int baseScore = defaultScore;

        // Factor in success rate
        double successRate = profile.getSuccessRate();
        if (successRate > 90) {
            baseScore += 20;
        } else if (successRate > 70) {
            baseScore += 10;
        } else if (successRate < 50) {
            baseScore -= 20;
        }

        // Factor in reports (heavily penalize)
        baseScore -= (profile.getReportCount() * 15);

        // Factor in positive feedback
        double positiveFeedbackRate = profile.getPositiveFeedbackRate();
        if (positiveFeedbackRate > 80) {
            baseScore += 15;
        } else if (positiveFeedbackRate > 60) {
            baseScore += 10;
        }

        // Factor in account age
        if (profile.getAccountAgeDays() != null) {
            if (profile.getAccountAgeDays() < 7) {
                baseScore -= 10; // New accounts are riskier
            } else if (profile.getAccountAgeDays() > 365) {
                baseScore += 10; // Older accounts are more trustworthy
            }
        }

        // Factor in transaction volume
        if (profile.getTotalTransactions() > 100) {
            baseScore += 10;
        } else if (profile.getTotalTransactions() > 50) {
            baseScore += 5;
        }

        // Verified seller bonus
        if (Boolean.TRUE.equals(profile.getIsVerifiedSeller())) {
            baseScore += verifiedSellerBonus;
        }

        // Apply score decay for inactive accounts
        if (profile.getLastTransactionDate() != null) {
            long daysSinceLastTransaction = ChronoUnit.DAYS.between(profile.getLastTransactionDate(), LocalDateTime.now());
            if (daysSinceLastTransaction > scoreDecayDays) {
                baseScore -= (int) ((daysSinceLastTransaction - scoreDecayDays) / 10);
            }
        }

        // Ensure score is within bounds
        return Math.max(0, Math.min(100, baseScore));
    }

    private void updateAccountAge(ReputationProfile profile) {
        if (profile.getCreatedAt() != null) {
            long daysSinceCreation = ChronoUnit.DAYS.between(profile.getCreatedAt(), LocalDateTime.now());
            profile.setAccountAgeDays((int) daysSinceCreation);
        }
    }

    private RiskLevel determineRiskLevel(int score) {
        if (score >= 70) {
            return RiskLevel.LOW;
        } else if (score >= 40) {
            return RiskLevel.MEDIUM;
        } else {
            return RiskLevel.HIGH;
        }
    }

    private ReputationScoreResponse convertToResponse(ReputationProfile profile) {
        ReputationScoreResponse response = new ReputationScoreResponse();
        response.setRecipientId(profile.getUserId());
        response.setScore(profile.getScore());
        response.setRiskLevel(determineRiskLevel(profile.getScore()));
        response.setIsVerifiedSeller(profile.getIsVerifiedSeller());
        response.setTotalTransactions(profile.getTotalTransactions());
        response.setReportCount(profile.getReportCount());

        // Set appropriate message based on score
        if (profile.getScore() >= 70) {
            response.setMessage("Usuário confiável com bom histórico");
        } else if (profile.getScore() >= 40) {
            response.setMessage("Usuário com histórico moderado - proceda com cautela");
        } else {
            response.setMessage("ATENÇÃO: Usuário com histórico de problemas");
        }

        return response;
    }
}

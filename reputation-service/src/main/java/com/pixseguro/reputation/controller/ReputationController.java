package com.pixseguro.reputation.controller;

import com.pixseguro.reputation.service.ReputationService;
import common.dto.ReputationScoreResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reputation")
@CrossOrigin(origins = "*")
public class ReputationController {

    private static final Logger logger = LoggerFactory.getLogger(ReputationController.class);

    @Autowired
    private ReputationService reputationService;

    @GetMapping("/{userId}")
    public ResponseEntity<ReputationScoreResponse> getReputationScore(@PathVariable("userId") String userId) {
        try {
            logger.info("Getting reputation score for user: {}", userId);
            ReputationScoreResponse response = reputationService.getReputationScore(userId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error getting reputation score for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{userId}/transaction")
    public ResponseEntity<Void> updateTransactionStats(
            @PathVariable("userId") String userId,
            @RequestParam("successful") boolean successful) {
        try {
            logger.info("Updating transaction stats for user: {} (successful: {})", userId, successful);
            reputationService.updateTransactionStats(userId, successful);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error updating transaction stats for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{userId}/report")
    public ResponseEntity<Void> addReport(@PathVariable("userId") String userId) {
        try {
            logger.info("Adding report for user: {}", userId);
            reputationService.addReport(userId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error adding report for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{userId}/positive-feedback")
    public ResponseEntity<Void> addPositiveFeedback(@PathVariable("userId") String userId) {
        try {
            logger.info("Adding positive feedback for user: {}", userId);
            reputationService.addPositiveFeedback(userId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error adding positive feedback for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{userId}/verify-seller")
    public ResponseEntity<Void> verifyAsSeller(@PathVariable("userId") String userId) {
        try {
            logger.info("Verifying user as seller: {}", userId);
            reputationService.verifyAsSeller(userId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error verifying user {} as seller: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/high-risk")
    public ResponseEntity<List<ReputationScoreResponse>> getHighRiskUsers() {
        try {
            logger.info("Getting high risk users");
            List<ReputationScoreResponse> response = reputationService.getHighRiskUsers();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error getting high risk users: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/verified-sellers")
    public ResponseEntity<List<ReputationScoreResponse>> getVerifiedSellers() {
        try {
            logger.info("Getting verified sellers");
            List<ReputationScoreResponse> response = reputationService.getVerifiedSellers();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error getting verified sellers: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Reputation Service is running");
    }
}

package com.pixseguro.simulator.controller;

import com.pixseguro.simulator.service.SimulatorService;
import common.dto.FeedbackRequest;
import common.dto.SimulationAnswerRequest;
import common.dto.SimulationRequest;
import common.dto.SimulationResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/simulator")
@CrossOrigin(origins = "*")
public class SimulatorController {

    private static final Logger logger = LoggerFactory.getLogger(SimulatorController.class);

    @Autowired
    private SimulatorService simulatorService;

    @PostMapping("/start")
    public ResponseEntity<SimulationResponse> startSimulation(@Valid @RequestBody SimulationRequest request) {
        try {
            logger.info("Starting simulation for user: {}", request.getUserId());
            SimulationResponse response = simulatorService.startSimulation(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Error starting simulation: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error starting simulation: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/answer")
    public ResponseEntity<SimulationResponse> submitAnswer(@Valid @RequestBody SimulationAnswerRequest request) {
        try {
            logger.info("Submitting answer for session: {}", request.getSessionId());
            SimulationResponse response = simulatorService.submitAnswer(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Error submitting answer: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error submitting answer: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<List<SimulationResponse>> getUserHistory(@PathVariable("userId") String userId) {
        try {
            logger.info("Getting simulation history for user: {}", userId);
            List<SimulationResponse> history = simulatorService.getUserHistory(userId);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            logger.error("Error getting user history for {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/abandon/{sessionId}")
    public ResponseEntity<Void> abandonSession(@PathVariable("sessionId") Long sessionId) {
        try {
            logger.info("Abandoning session: {}", sessionId);
            simulatorService.abandonSession(sessionId);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            logger.error("Error abandoning session: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error abandoning session: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/feedback/{sessionId}")
    public ResponseEntity<Void> submitFeedback(@PathVariable("sessionId") Long sessionId,
                                               @RequestBody(required = false) FeedbackRequest feedbackRequest) {
        try {
            logger.info("Submitting feedback for session: {}", sessionId);
            if (feedbackRequest != null) {
                // Use rating for both difficulty and usefulness, combine comment and suggestions for feedback
                String combinedFeedback = feedbackRequest.getComment();
                if (feedbackRequest.getSuggestions() != null && !feedbackRequest.getSuggestions().trim().isEmpty()) {
                    combinedFeedback = (combinedFeedback != null ? combinedFeedback + " | Suggestions: " : "Suggestions: ") + feedbackRequest.getSuggestions();
                }
                simulatorService.submitFeedback(sessionId, feedbackRequest.getRating(), feedbackRequest.getRating(), combinedFeedback);
            } else {
                simulatorService.submitFeedback(sessionId, null, null, null);
            }
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            logger.error("Error submitting feedback: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error submitting feedback: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/expire-sessions")
    public ResponseEntity<Void> expireOldSessions() {
        try {
            logger.info("Expiring old sessions");
            simulatorService.expireOldSessions();
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error expiring old sessions: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Simulator Service is running");
    }
}

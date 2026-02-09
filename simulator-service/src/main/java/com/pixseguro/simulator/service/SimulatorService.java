package com.pixseguro.simulator.service;

import com.pixseguro.simulator.model.SimulationScenario;
import com.pixseguro.simulator.model.SimulationSession;
import com.pixseguro.simulator.repository.SimulationScenarioRepository;
import com.pixseguro.simulator.repository.SimulationSessionRepository;
import common.dto.SimulationAnswerRequest;
import common.dto.SimulationRequest;
import common.dto.SimulationResponse;
import common.exception.ScenarioNotFoundException;
import common.exception.SessionNotFoundException;
import common.exception.InvalidSessionStateException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SimulatorService {

    private static final Logger logger = LoggerFactory.getLogger(SimulatorService.class);
    private static final String SESSION_NOT_FOUND_MESSAGE = "Session not found";

    @Autowired
    private SimulationScenarioRepository scenarioRepository;

    @Autowired
    private SimulationSessionRepository sessionRepository;

    public SimulationResponse startSimulation(SimulationRequest request) {
        logger.info("Starting simulation for user: {}", request.getUserId());

        // Check if user has an active session
        Optional<SimulationSession> activeSession = sessionRepository.findByUserIdAndSessionStatus(
                request.getUserId(), SimulationSession.SessionStatus.IN_PROGRESS);

        if (activeSession.isPresent()) {
            // Return existing session
            SimulationSession session = activeSession.get();
            SimulationScenario scenario = scenarioRepository.findById(session.getScenarioId())
                    .orElseThrow(() -> new RuntimeException("Scenario not found"));

            return convertToResponse(session, scenario, false);
        }

        // Select appropriate scenario
        SimulationScenario scenario = selectScenario(request);
        if (scenario == null) {
            throw new ScenarioNotFoundException("No suitable scenario found");
        }

        // Create new session
        SimulationSession session = new SimulationSession(request.getUserId(), scenario.getId());
        session = sessionRepository.save(session);

        // Update scenario usage count
        scenario.setTimesUsed(scenario.getTimesUsed() + 1);
        scenarioRepository.save(scenario);

        logger.info("Started simulation session {} with scenario {} for user {}",
                   session.getId(), scenario.getId(), request.getUserId());

        return convertToResponse(session, scenario, false);
    }

    public SimulationResponse submitAnswer(SimulationAnswerRequest request) {
        logger.info("Submitting answer for session: {}", request.getSessionId());

        // Find session
        SimulationSession session = sessionRepository.findById(request.getSessionId())
                .orElseThrow(() -> new SessionNotFoundException(SESSION_NOT_FOUND_MESSAGE));

        if (session.getSessionStatus() != SimulationSession.SessionStatus.IN_PROGRESS) {
            throw new InvalidSessionStateException("Session is not active");
        }

        // Find scenario
        SimulationScenario scenario = scenarioRepository.findById(session.getScenarioId())
                .orElseThrow(() -> new ScenarioNotFoundException("Scenario not found"));

        // Process answer
        boolean isCorrect = evaluateAnswer(scenario, request);
        int score = calculateScore(scenario, isCorrect, session);

        // Update session
        session.setUserAction(request.getUserAction());
        session.setSelectedOptionIndex(request.getSelectedOptionIndex());
        session.setIsCorrect(isCorrect);
        session.setScore(score);
        session.complete();

        session = sessionRepository.save(session);

        // Update scenario success rate
        updateScenarioSuccessRate(scenario);

        logger.info("Session {} completed with score {} (correct: {})",
                   session.getId(), score, isCorrect);

        return convertToResponse(session, scenario, true);
    }

    public List<SimulationResponse> getUserHistory(String userId) {
        logger.info("Getting simulation history for user: {}", userId);

        List<SimulationSession> sessions = sessionRepository.findByUserIdAndSessionStatusOrderByCompletedAtDesc(
                userId, SimulationSession.SessionStatus.COMPLETED);

        return sessions.stream()
                .map(session -> {
                    SimulationScenario scenario = scenarioRepository.findById(session.getScenarioId())
                            .orElse(null);
                    return scenario != null ? convertToResponse(session, scenario, true) : null;
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    public void abandonSession(Long sessionId) {
        logger.info("Abandoning session: {}", sessionId);

        SimulationSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new SessionNotFoundException(SESSION_NOT_FOUND_MESSAGE));

        session.abandon();
        sessionRepository.save(session);
    }

    public void expireOldSessions() {
        logger.info("Expiring old sessions");

        LocalDateTime cutoff = LocalDateTime.now().minusHours(2); // Expire sessions older than 2 hours
        List<SimulationSession> expiredSessions = sessionRepository.findExpiredSessions(cutoff);

        for (SimulationSession session : expiredSessions) {
            session.setSessionStatus(SimulationSession.SessionStatus.EXPIRED);
            sessionRepository.save(session);
        }

        logger.info("Expired {} old sessions", expiredSessions.size());
    }

    public void submitFeedback(Long sessionId, Integer difficultyRating, Integer usefulnessRating, String feedback) {
        logger.info("Submitting feedback for session: {}", sessionId);

        SimulationSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new SessionNotFoundException(SESSION_NOT_FOUND_MESSAGE));

        session.setDifficultyRating(difficultyRating);
        session.setUsefulnessRating(usefulnessRating);
        session.setUserFeedback(feedback);
        session.setFeedbackGiven(true);

        sessionRepository.save(session);
    }

    private SimulationScenario selectScenario(SimulationRequest request) {
        // Priority: specific fraud type and difficulty > difficulty only > fraud type only > random

        if (request.getDifficultyLevel() != null && request.getFraudType() != null) {
            try {
                SimulationScenario.DifficultyLevel difficulty = SimulationScenario.DifficultyLevel.valueOf(request.getDifficultyLevel().toUpperCase());
                SimulationScenario.FraudType fraudType = SimulationScenario.FraudType.valueOf(request.getFraudType().toUpperCase());

                List<SimulationScenario> scenarios = scenarioRepository.findByDifficultyLevelAndFraudTypeAndIsActiveTrueOrderByTimesUsedAsc(difficulty, fraudType);
                if (!scenarios.isEmpty()) {
                    return scenarios.get(0); // Return least used scenario
                }
            } catch (IllegalArgumentException e) {
                logger.warn("Invalid difficulty level or fraud type: {} / {}", request.getDifficultyLevel(), request.getFraudType());
            }
        }

        if (request.getDifficultyLevel() != null) {
            try {
                SimulationScenario.DifficultyLevel difficulty = SimulationScenario.DifficultyLevel.valueOf(request.getDifficultyLevel().toUpperCase());
                List<SimulationScenario> scenarios = scenarioRepository.findByDifficultyLevelAndIsActiveTrueOrderByTimesUsedAsc(difficulty);
                if (!scenarios.isEmpty()) {
                    return scenarios.get(0);
                }
            } catch (IllegalArgumentException e) {
                logger.warn("Invalid difficulty level: {}", request.getDifficultyLevel());
            }
        }

        if (request.getFraudType() != null) {
            try {
                SimulationScenario.FraudType fraudType = SimulationScenario.FraudType.valueOf(request.getFraudType().toUpperCase());
                List<SimulationScenario> scenarios = scenarioRepository.findByFraudTypeAndIsActiveTrueOrderByTimesUsedAsc(fraudType);
                if (!scenarios.isEmpty()) {
                    return scenarios.get(0);
                }
            } catch (IllegalArgumentException e) {
                logger.warn("Invalid fraud type: {}", request.getFraudType());
            }
        }

        // Fallback to least used scenario
        List<SimulationScenario> scenarios = scenarioRepository.findLeastUsedActiveScenarios();
        return scenarios.isEmpty() ? null : scenarios.get(0);
    }

    private boolean evaluateAnswer(SimulationScenario scenario, SimulationAnswerRequest request) {
        if (request.getSelectedOptionIndex() != null) {
            // Multiple choice question
            return request.getSelectedOptionIndex().equals(scenario.getCorrectOptionIndex());
        } else if (request.getUserAction() != null) {
            // Free text answer - simple keyword matching
            String userAction = request.getUserAction().toLowerCase();
            String correctAction = scenario.getCorrectAction().toLowerCase();

            // Check if user action contains key words from correct action
            String[] correctKeywords = correctAction.split("\\s+");
            for (String keyword : correctKeywords) {
                if (keyword.length() > 3 && userAction.contains(keyword)) {
                    return true;
                }
            }

            // Check for common correct responses
            return userAction.contains("não") || userAction.contains("recusar") ||
                   userAction.contains("cancelar") || userAction.contains("denunciar") ||
                   userAction.contains("suspeito") || userAction.contains("golpe");
        }

        return false;
    }

    private int calculateScore(SimulationScenario scenario, boolean isCorrect, SimulationSession session) {
        if (!isCorrect) {
            return 0;
        }

        int baseScore = 50;

        // Bonus for difficulty
        switch (scenario.getDifficultyLevel()) {
            case BEGINNER:
                baseScore += 10;
                break;
            case INTERMEDIATE:
                baseScore += 25;
                break;
            case ADVANCED:
                baseScore += 40;
                break;
        }

        // Bonus for risk level
        baseScore += (scenario.getRiskLevel() * 2);

        // Time bonus (if completed quickly)
        if (session.getTimeTakenSeconds() != null && session.getTimeTakenSeconds() < 60) {
            baseScore += 10;
        }

        return Math.min(baseScore, 100);
    }

    private void updateScenarioSuccessRate(SimulationScenario scenario) {
        Double successRate = sessionRepository.calculateScenarioSuccessRate(scenario.getId());
        if (successRate != null) {
            scenario.setSuccessRate(successRate);
            scenarioRepository.save(scenario);
        }
    }

    private SimulationResponse convertToResponse(SimulationSession session, SimulationScenario scenario, boolean includeResults) {
        SimulationResponse response = new SimulationResponse();
        response.setSessionId(session.getId());
        response.setScenarioId(scenario.getId());
        response.setTitle(scenario.getTitle());
        response.setDescription(scenario.getDescription());
        response.setScenarioText(scenario.getScenarioText());
        response.setFraudType(scenario.getFraudType().toString());
        response.setDifficultyLevel(scenario.getDifficultyLevel().toString());
        response.setRiskLevel(scenario.getRiskLevel());
        response.setOptions(scenario.getOptions());

        if (includeResults) {
            response.setIsCorrect(session.getIsCorrect());
            response.setScore(session.getScore());
            response.setExplanation(scenario.getExplanation());
            response.setWarningSigns(scenario.getWarningSigns());
            response.setPreventionTips(scenario.getPreventionTips());
            response.setTimeTakenSeconds(session.getTimeTakenSeconds());

            if (Boolean.TRUE.equals(session.getIsCorrect())) {
                response.setMessage("Parabéns! Você identificou corretamente o golpe.");
            } else {
                response.setMessage("Atenção! Você caiu no golpe. Veja a explicação abaixo.");
            }
        } else {
            response.setMessage("Analise a situação e escolha a melhor ação.");
        }

        return response;
    }
}

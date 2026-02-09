package com.pixseguro.simulator.repository;

import com.pixseguro.simulator.model.SimulationSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SimulationSessionRepository extends JpaRepository<SimulationSession, Long> {

    // Find sessions by user
    List<SimulationSession> findByUserIdOrderByStartedAtDesc(String userId);

    // Find active session for user
    Optional<SimulationSession> findByUserIdAndSessionStatus(String userId, SimulationSession.SessionStatus status);

    // Find sessions by scenario
    List<SimulationSession> findByScenarioIdOrderByStartedAtDesc(Long scenarioId);

    // Find completed sessions by user
    List<SimulationSession> findByUserIdAndSessionStatusOrderByCompletedAtDesc(String userId, SimulationSession.SessionStatus status);

    // Count user's completed sessions
    @Query("SELECT COUNT(s) FROM SimulationSession s WHERE s.userId = :userId AND s.sessionStatus = 'COMPLETED'")
    Long countCompletedSessionsByUser(@Param("userId") String userId);

    // Calculate user's average score
    @Query("SELECT AVG(s.score) FROM SimulationSession s WHERE s.userId = :userId AND s.sessionStatus = 'COMPLETED' AND s.score IS NOT NULL")
    Double calculateAverageScoreByUser(@Param("userId") String userId);

    // Find user's recent sessions
    @Query("SELECT s FROM SimulationSession s WHERE s.userId = :userId AND s.startedAt >= :since ORDER BY s.startedAt DESC")
    List<SimulationSession> findUserSessionsSince(@Param("userId") String userId, @Param("since") LocalDateTime since);

    // Find sessions that need to be expired (older than X hours and still in progress)
    @Query("SELECT s FROM SimulationSession s WHERE s.sessionStatus = 'IN_PROGRESS' AND s.startedAt < :cutoffTime")
    List<SimulationSession> findExpiredSessions(@Param("cutoffTime") LocalDateTime cutoffTime);

    // Calculate scenario success rate
    @Query("SELECT AVG(CASE WHEN s.isCorrect = true THEN 1.0 ELSE 0.0 END) FROM SimulationSession s WHERE s.scenarioId = :scenarioId AND s.sessionStatus = 'COMPLETED'")
    Double calculateScenarioSuccessRate(@Param("scenarioId") Long scenarioId);

    // Count scenario usage
    @Query("SELECT COUNT(s) FROM SimulationSession s WHERE s.scenarioId = :scenarioId")
    Long countScenarioUsage(@Param("scenarioId") Long scenarioId);

    // Find top performing users
    @Query("SELECT s.userId, AVG(s.score) as avgScore FROM SimulationSession s WHERE s.sessionStatus = 'COMPLETED' AND s.score IS NOT NULL GROUP BY s.userId ORDER BY avgScore DESC")
    List<Object[]> findTopPerformingUsers();

    // Find sessions with feedback
    List<SimulationSession> findByFeedbackGivenTrueOrderByCompletedAtDesc();

    // Calculate average difficulty rating for scenario
    @Query("SELECT AVG(s.difficultyRating) FROM SimulationSession s WHERE s.scenarioId = :scenarioId AND s.difficultyRating IS NOT NULL")
    Double calculateAverageDifficultyRating(@Param("scenarioId") Long scenarioId);

    // Calculate average usefulness rating for scenario
    @Query("SELECT AVG(s.usefulnessRating) FROM SimulationSession s WHERE s.scenarioId = :scenarioId AND s.usefulnessRating IS NOT NULL")
    Double calculateAverageUsefulnessRating(@Param("scenarioId") Long scenarioId);
}

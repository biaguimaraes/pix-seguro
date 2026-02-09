package com.pixseguro.simulator.repository;

import com.pixseguro.simulator.model.SimulationScenario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SimulationScenarioRepository extends JpaRepository<SimulationScenario, Long> {

    // Find active scenarios
    List<SimulationScenario> findByIsActiveTrueOrderByTimesUsedAsc();

    // Find scenarios by difficulty level
    List<SimulationScenario> findByDifficultyLevelAndIsActiveTrueOrderByTimesUsedAsc(SimulationScenario.DifficultyLevel difficultyLevel);

    // Find scenarios by fraud type
    List<SimulationScenario> findByFraudTypeAndIsActiveTrueOrderByTimesUsedAsc(SimulationScenario.FraudType fraudType);

    // Find scenarios by difficulty and fraud type
    List<SimulationScenario> findByDifficultyLevelAndFraudTypeAndIsActiveTrueOrderByTimesUsedAsc(
            SimulationScenario.DifficultyLevel difficultyLevel, 
            SimulationScenario.FraudType fraudType);

    // Find scenarios by risk level
    List<SimulationScenario> findByRiskLevelAndIsActiveTrueOrderByTimesUsedAsc(Integer riskLevel);

    // Get random scenario
    @Query(value = "SELECT * FROM simulation_scenarios WHERE is_active = true ORDER BY RANDOM() LIMIT 1", nativeQuery = true)
    SimulationScenario findRandomActiveScenario();

    // Get random scenario by difficulty
    @Query(value = "SELECT * FROM simulation_scenarios WHERE is_active = true AND difficulty_level = :difficultyLevel ORDER BY RANDOM() LIMIT 1", nativeQuery = true)
    SimulationScenario findRandomActiveScenarioByDifficulty(@Param("difficultyLevel") String difficultyLevel);

    // Get random scenario by fraud type
    @Query(value = "SELECT * FROM simulation_scenarios WHERE is_active = true AND fraud_type = :fraudType ORDER BY RANDOM() LIMIT 1", nativeQuery = true)
    SimulationScenario findRandomActiveScenarioByFraudType(@Param("fraudType") String fraudType);

    // Get least used scenarios for balancing
    @Query("SELECT s FROM SimulationScenario s WHERE s.isActive = true ORDER BY s.timesUsed ASC, s.id ASC")
    List<SimulationScenario> findLeastUsedActiveScenarios();

    // Find scenarios with low success rate (need improvement)
    @Query("SELECT s FROM SimulationScenario s WHERE s.isActive = true AND s.successRate < :maxSuccessRate ORDER BY s.successRate ASC")
    List<SimulationScenario> findScenariosWithLowSuccessRate(@Param("maxSuccessRate") Double maxSuccessRate);

    // Find popular scenarios (high usage)
    @Query("SELECT s FROM SimulationScenario s WHERE s.isActive = true ORDER BY s.timesUsed DESC")
    List<SimulationScenario> findMostUsedScenarios();
}

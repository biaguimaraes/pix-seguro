package com.pixseguro.reputation.repository;

import com.pixseguro.reputation.model.ReputationProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReputationRepository extends JpaRepository<ReputationProfile, Long> {

    // Find by user ID
    Optional<ReputationProfile> findByUserId(String userId);

    // Find verified sellers
    List<ReputationProfile> findByIsVerifiedSellerTrue();

    // Find profiles with high scores
    @Query("SELECT r FROM ReputationProfile r WHERE r.score >= :minScore ORDER BY r.score DESC")
    List<ReputationProfile> findByScoreGreaterThanEqual(@Param("minScore") Integer minScore);

    // Find profiles with low scores
    @Query("SELECT r FROM ReputationProfile r WHERE r.score <= :maxScore ORDER BY r.score ASC")
    List<ReputationProfile> findByScoreLessThanEqual(@Param("maxScore") Integer maxScore);

    // Find profiles with many reports
    @Query("SELECT r FROM ReputationProfile r WHERE r.reportCount >= :minReports ORDER BY r.reportCount DESC")
    List<ReputationProfile> findByReportCountGreaterThanEqual(@Param("minReports") Integer minReports);

    // Find profiles with high transaction volume
    @Query("SELECT r FROM ReputationProfile r WHERE r.totalTransactions >= :minTransactions ORDER BY r.totalTransactions DESC")
    List<ReputationProfile> findByTotalTransactionsGreaterThanEqual(@Param("minTransactions") Integer minTransactions);

    // Find new accounts (by account age)
    @Query("SELECT r FROM ReputationProfile r WHERE r.accountAgeDays <= :maxAgeDays ORDER BY r.createdAt DESC")
    List<ReputationProfile> findNewAccounts(@Param("maxAgeDays") Integer maxAgeDays);

    // Check if user exists
    boolean existsByUserId(String userId);
}

package com.pixseguro.transaction.repository;

import com.pixseguro.transaction.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // Find transactions by sender
    List<Transaction> findBySenderIdOrderByCreatedAtDesc(String senderId);

    // Find transactions by recipient
    List<Transaction> findByRecipientIdOrderByCreatedAtDesc(String recipientId);

    // Find suspicious transactions
    List<Transaction> findByIsSuspiciousTrue();

    // Find transactions by status
    List<Transaction> findByStatus(Transaction.TransactionStatus status);

    // Find transactions within a time range
    List<Transaction> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    // Find transactions by sender within time range
    @Query("SELECT t FROM Transaction t WHERE t.senderId = :senderId AND t.createdAt >= :since")
    List<Transaction> findBySenderIdSince(@Param("senderId") String senderId, @Param("since") LocalDateTime since);

    // Find transactions by recipient within time range
    @Query("SELECT t FROM Transaction t WHERE t.recipientId = :recipientId AND t.createdAt >= :since")
    List<Transaction> findByRecipientIdSince(@Param("recipientId") String recipientId, @Param("since") LocalDateTime since);

    // Count transactions by sender in time window
    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.senderId = :senderId AND t.createdAt >= :since")
    Long countBySenderIdSince(@Param("senderId") String senderId, @Param("since") LocalDateTime since);

    // Count transactions by recipient in time window
    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.recipientId = :recipientId AND t.createdAt >= :since")
    Long countByRecipientIdSince(@Param("recipientId") String recipientId, @Param("since") LocalDateTime since);

    // Find transactions with similar amounts
    @Query("SELECT t FROM Transaction t WHERE t.amount BETWEEN :minAmount AND :maxAmount AND t.createdAt >= :since")
    List<Transaction> findBySimilarAmountSince(@Param("minAmount") BigDecimal minAmount, 
                                               @Param("maxAmount") BigDecimal maxAmount, 
                                               @Param("since") LocalDateTime since);

    // Find high-risk transactions
    @Query("SELECT t FROM Transaction t WHERE t.riskScore >= :minRiskScore ORDER BY t.riskScore DESC")
    List<Transaction> findHighRiskTransactions(@Param("minRiskScore") Integer minRiskScore);

    // Find recent transactions for pattern analysis
    @Query("SELECT t FROM Transaction t WHERE t.createdAt >= :since ORDER BY t.createdAt DESC")
    List<Transaction> findRecentTransactions(@Param("since") LocalDateTime since);
}

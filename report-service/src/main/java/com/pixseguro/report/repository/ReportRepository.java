package com.pixseguro.report.repository;

import com.pixseguro.report.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {

    // Find reports by transaction ID
    List<Report> findByTransactionId(Long transactionId);

    // Find reports by reporter
    List<Report> findByReporterIdOrderByCreatedAtDesc(String reporterId);

    // Find reports against a specific user
    List<Report> findByReportedUserIdOrderByCreatedAtDesc(String reportedUserId);

    // Find reports by status
    List<Report> findByStatusOrderByCreatedAtDesc(Report.ReportStatus status);

    // Find reports by priority
    List<Report> findByPriorityOrderByCreatedAtDesc(Report.ReportPriority priority);

    // Find pending reports
    List<Report> findByStatusInOrderByPriorityDescCreatedAtAsc(List<Report.ReportStatus> statuses);

    // Count reports against a user
    @Query("SELECT COUNT(r) FROM Report r WHERE r.reportedUserId = :userId")
    Long countByReportedUserId(@Param("userId") String userId);

    // Count reports against a user within time window
    @Query("SELECT COUNT(r) FROM Report r WHERE r.reportedUserId = :userId AND r.createdAt >= :since")
    Long countByReportedUserIdSince(@Param("userId") String userId, @Param("since") LocalDateTime since);

    // Find reports that triggered auto-freeze
    List<Report> findByAutoFrozenTrueOrderByCreatedAtDesc();

    // Find high priority pending reports
    @Query("SELECT r FROM Report r WHERE r.status IN ('PENDING', 'INVESTIGATING') AND r.priority IN ('HIGH', 'CRITICAL') ORDER BY r.priority DESC, r.createdAt ASC")
    List<Report> findHighPriorityPendingReports();

    // Find reports by investigator
    List<Report> findByInvestigatorIdOrderByUpdatedAtDesc(String investigatorId);

    // Find reports within date range
    @Query("SELECT r FROM Report r WHERE r.createdAt BETWEEN :startDate AND :endDate ORDER BY r.createdAt DESC")
    List<Report> findByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    // Find reports by reason
    List<Report> findByReasonContainingIgnoreCaseOrderByCreatedAtDesc(String reason);

    // Check if transaction already reported by user
    boolean existsByTransactionIdAndReporterId(Long transactionId, String reporterId);
}

package com.pixseguro.report.service;

import com.pixseguro.report.model.Report;
import com.pixseguro.report.repository.ReportRepository;
import common.dto.ReportRequest;
import common.exception.DuplicateReportException;
import common.exception.ReportNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Service
public class ReportService {

    private static final Logger logger = LoggerFactory.getLogger(ReportService.class);

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private WebClient.Builder webClientBuilder;

    @Value("${app.services.reputation-service.url}")
    private String reputationServiceUrl;

    @Value("${app.services.transaction-service.url}")
    private String transactionServiceUrl;

    @Value("${app.report.auto-freeze-threshold:3}")
    private Integer autoFreezeThreshold;

    @Value("${app.report.investigation-timeout-hours:24}")
    private Integer investigationTimeoutHours;

    public Report createReport(ReportRequest request, String reportedUserId) {
        logger.info("Creating report for transaction {} by user {}", request.getTransactionId(), request.getReporterId());

        // Check if user already reported this transaction
        if (reportRepository.existsByTransactionIdAndReporterId(request.getTransactionId(), request.getReporterId())) {
            throw new DuplicateReportException("User has already reported this transaction");
        }

        // Create report
        Report report = new Report(
            request.getTransactionId(),
            request.getReporterId(),
            reportedUserId,
            request.getReason()
        );
        report.setDescription(request.getDescription());
        report.setEvidenceUrl(request.getEvidenceUrl());

        // Determine priority based on reason
        report.setPriority(determinePriority(request.getReason()));

        // Save report
        report = reportRepository.save(report);

        // Check if auto-freeze should be triggered
        checkAndTriggerAutoFreeze(reportedUserId, report);

        // Update reputation service
        updateReputationService(reportedUserId);

        logger.info("Report {} created successfully", report.getId());
        return report;
    }

    public Report updateReportStatus(Long reportId, Report.ReportStatus status, String investigatorId, String notes) {
        logger.info("Updating report {} status to {} by investigator {}", reportId, status, investigatorId);

        Optional<Report> reportOpt = reportRepository.findById(reportId);
        if (reportOpt.isEmpty()) {
            throw new ReportNotFoundException("Report not found");
        }

        Report report = reportOpt.get();
        report.setStatus(status);
        report.setInvestigatorId(investigatorId);
        report.setInvestigationNotes(notes);

        if (status == Report.ReportStatus.INVESTIGATING && report.getInvestigatedAt() == null) {
            report.setInvestigatedAt(LocalDateTime.now());
        }

        return reportRepository.save(report);
    }

    public Report resolveReport(Long reportId, String investigatorId, String resolution) {
        logger.info("Resolving report {} by investigator {}", reportId, investigatorId);

        Optional<Report> reportOpt = reportRepository.findById(reportId);
        if (reportOpt.isEmpty()) {
            throw new ReportNotFoundException("Report not found");
        }

        Report report = reportOpt.get();
        report.setStatus(Report.ReportStatus.RESOLVED);
        report.setInvestigatorId(investigatorId);
        report.setResolution(resolution);
        report.setInvestigatedAt(LocalDateTime.now());

        return reportRepository.save(report);
    }

    public List<Report> getPendingReports() {
        List<Report.ReportStatus> pendingStatuses = Arrays.asList(
            Report.ReportStatus.PENDING,
            Report.ReportStatus.INVESTIGATING
        );
        return reportRepository.findByStatusInOrderByPriorityDescCreatedAtAsc(pendingStatuses);
    }

    public List<Report> getHighPriorityReports() {
        return reportRepository.findHighPriorityPendingReports();
    }

    public List<Report> getReportsByUser(String userId) {
        return reportRepository.findByReportedUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Report> getReportsByReporter(String reporterId) {
        return reportRepository.findByReporterIdOrderByCreatedAtDesc(reporterId);
    }

    public List<Report> getReportsByTransaction(Long transactionId) {
        return reportRepository.findByTransactionId(transactionId);
    }

    public List<Report> getAutoFrozenReports() {
        return reportRepository.findByAutoFrozenTrueOrderByCreatedAtDesc();
    }

    public Long getReportCountForUser(String userId) {
        return reportRepository.countByReportedUserId(userId);
    }

    public Long getRecentReportCountForUser(String userId, int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        return reportRepository.countByReportedUserIdSince(userId, since);
    }

    public void escalateOverdueReports() {
        logger.info("Checking for overdue reports to escalate");

        LocalDateTime cutoff = LocalDateTime.now().minusHours(investigationTimeoutHours);
        List<Report> pendingReports = reportRepository.findByStatusOrderByCreatedAtDesc(Report.ReportStatus.PENDING);

        for (Report report : pendingReports) {
            if (report.getCreatedAt().isBefore(cutoff)) {
                report.setStatus(Report.ReportStatus.ESCALATED);
                report.setPriority(Report.ReportPriority.HIGH);
                reportRepository.save(report);

                logger.warn("Escalated overdue report {} created at {}", report.getId(), report.getCreatedAt());
            }
        }
    }

    private void checkAndTriggerAutoFreeze(String reportedUserId, Report currentReport) {
        // Count recent reports against this user (last 24 hours)
        Long recentReportCount = getRecentReportCountForUser(reportedUserId, 24);

        logger.info("User {} has {} recent reports", reportedUserId, recentReportCount);

        if (recentReportCount >= autoFreezeThreshold) {
            logger.warn("Auto-freeze triggered for user {} with {} reports", reportedUserId, recentReportCount);

            currentReport.setAutoFrozen(true);
            currentReport.setPriority(Report.ReportPriority.CRITICAL);
            currentReport.setStatus(Report.ReportStatus.INVESTIGATING);

            // Here you would integrate with the banking system to freeze the account
            // For simulation purposes, we'll just log it
            logger.warn("ACCOUNT FROZEN: User {} account has been automatically frozen due to multiple reports", reportedUserId);

            // Notify administrators
            notifyAdministrators(reportedUserId, recentReportCount);
        }
    }

    private Report.ReportPriority determinePriority(String reason) {
        String lowerReason = reason.toLowerCase();

        if (lowerReason.contains("fraude") || lowerReason.contains("golpe") || lowerReason.contains("roubo")) {
            return Report.ReportPriority.CRITICAL;
        } else if (lowerReason.contains("suspeito") || lowerReason.contains("duvidoso")) {
            return Report.ReportPriority.HIGH;
        } else if (lowerReason.contains("erro") || lowerReason.contains("problema")) {
            return Report.ReportPriority.MEDIUM;
        } else {
            return Report.ReportPriority.LOW;
        }
    }

    private void updateReputationService(String userId) {
        try {
            WebClient webClient = webClientBuilder.build();
            webClient.post()
                    .uri(reputationServiceUrl + "/reputation/" + userId + "/report")
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            logger.info("Updated reputation service for user {}", userId);
        } catch (Exception e) {
            logger.error("Failed to update reputation service for user {}: {}", userId, e.getMessage());
        }
    }

    private void notifyAdministrators(String userId, Long reportCount) {
        // In a real implementation, this would send emails, SMS, or push notifications
        logger.warn("ADMIN NOTIFICATION: User {} has been auto-frozen with {} reports. Immediate investigation required.", userId, reportCount);

        // TODO: Integrate with notification services
        // Future: emailService.sendAdminAlert(userId, reportCount);
        // Future: slackService.sendAlert(userId, reportCount);
    }
}

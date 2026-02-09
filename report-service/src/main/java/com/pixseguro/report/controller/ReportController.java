package com.pixseguro.report.controller;

import com.pixseguro.report.model.Report;
import com.pixseguro.report.service.ReportService;
import common.dto.ReportRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    private static final Logger logger = LoggerFactory.getLogger(ReportController.class);

    @Autowired
    private ReportService reportService;

    @PostMapping
    public ResponseEntity<Report> createReport(@Valid @RequestBody ReportRequest request,
                                               @RequestParam("reportedUserId") String reportedUserId) {
        try {
            logger.info("Creating report for transaction {} against user {}", request.getTransactionId(), reportedUserId);
            Report report = reportService.createReport(request, reportedUserId);
            return ResponseEntity.status(HttpStatus.CREATED).body(report);
        } catch (RuntimeException e) {
            logger.error("Error creating report: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error creating report: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{reportId}/status")
    public ResponseEntity<Report> updateReportStatus(@PathVariable("reportId") Long reportId,
                                                     @RequestParam("status") Report.ReportStatus status,
                                                     @RequestParam("investigatorId") String investigatorId,
                                                     @RequestParam(value = "notes", required = false) String notes) {
        try {
            logger.info("Updating report {} status to {} by {}", reportId, status, investigatorId);
            Report report = reportService.updateReportStatus(reportId, status, investigatorId, notes);
            return ResponseEntity.ok(report);
        } catch (RuntimeException e) {
            logger.error("Error updating report status: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error updating report status: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{reportId}/resolve")
    public ResponseEntity<Report> resolveReport(@PathVariable("reportId") Long reportId,
                                                @RequestParam("investigatorId") String investigatorId,
                                                @RequestParam("resolution") String resolution) {
        try {
            logger.info("Resolving report {} by {}", reportId, investigatorId);
            Report report = reportService.resolveReport(reportId, investigatorId, resolution);
            return ResponseEntity.ok(report);
        } catch (RuntimeException e) {
            logger.error("Error resolving report: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error resolving report: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Report>> getPendingReports() {
        try {
            logger.info("Fetching pending reports");
            List<Report> reports = reportService.getPendingReports();
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.error("Error fetching pending reports: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/high-priority")
    public ResponseEntity<List<Report>> getHighPriorityReports() {
        try {
            logger.info("Fetching high priority reports");
            List<Report> reports = reportService.getHighPriorityReports();
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.error("Error fetching high priority reports: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Report>> getReportsByUser(@PathVariable("userId") String userId) {
        try {
            logger.info("Fetching reports for user {}", userId);
            List<Report> reports = reportService.getReportsByUser(userId);
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.error("Error fetching reports for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/reporter/{reporterId}")
    public ResponseEntity<List<Report>> getReportsByReporter(@PathVariable("reporterId") String reporterId) {
        try {
            logger.info("Fetching reports by reporter {}", reporterId);
            List<Report> reports = reportService.getReportsByReporter(reporterId);
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.error("Error fetching reports by reporter {}: {}", reporterId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/transaction/{transactionId}")
    public ResponseEntity<List<Report>> getReportsByTransaction(@PathVariable("transactionId") Long transactionId) {
        try {
            logger.info("Fetching reports for transaction {}", transactionId);
            List<Report> reports = reportService.getReportsByTransaction(transactionId);
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.error("Error fetching reports for transaction {}: {}", transactionId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/auto-frozen")
    public ResponseEntity<List<Report>> getAutoFrozenReports() {
        try {
            logger.info("Fetching auto-frozen reports");
            List<Report> reports = reportService.getAutoFrozenReports();
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.error("Error fetching auto-frozen reports: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/user/{userId}/count")
    public ResponseEntity<Long> getReportCountForUser(@PathVariable("userId") String userId) {
        try {
            logger.info("Getting report count for user {}", userId);
            Long count = reportService.getReportCountForUser(userId);
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            logger.error("Error getting report count for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/escalate-overdue")
    public ResponseEntity<Void> escalateOverdueReports() {
        try {
            logger.info("Escalating overdue reports");
            reportService.escalateOverdueReports();
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error escalating overdue reports: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Report Service is running");
    }
}

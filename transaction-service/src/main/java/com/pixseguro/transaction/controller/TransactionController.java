package com.pixseguro.transaction.controller;

import com.pixseguro.transaction.service.TransactionService;
import common.dto.TransactionRequest;
import common.dto.TransactionResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    private static final Logger logger = LoggerFactory.getLogger(TransactionController.class);

    @Autowired
    private TransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponse> processTransaction(@Valid @RequestBody TransactionRequest request) {
        try {
            logger.info("Received transaction request from {} to {}", request.getSenderId(), request.getRecipientId());
            TransactionResponse response = transactionService.processTransaction(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error processing transaction: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{transactionId}/confirm")
    public ResponseEntity<TransactionResponse> confirmTransaction(@PathVariable("transactionId") Long transactionId) {
        try {
            logger.info("Confirming transaction {}", transactionId);
            TransactionResponse response = transactionService.confirmTransaction(transactionId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Error confirming transaction {}: {}", transactionId, e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Unexpected error confirming transaction {}: {}", transactionId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<TransactionResponse>> getUserTransactions(@PathVariable("userId") String userId) {
        try {
            logger.info("Fetching transactions for user {}", userId);
            List<TransactionResponse> transactions = transactionService.getTransactionsByUser(userId);
            return ResponseEntity.ok(transactions);
        } catch (Exception e) {
            logger.error("Error fetching transactions for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/suspicious")
    public ResponseEntity<List<TransactionResponse>> getSuspiciousTransactions() {
        try {
            logger.info("Fetching suspicious transactions");
            List<TransactionResponse> transactions = transactionService.getSuspiciousTransactions();
            return ResponseEntity.ok(transactions);
        } catch (Exception e) {
            logger.error("Error fetching suspicious transactions: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Transaction Service is running");
    }
}

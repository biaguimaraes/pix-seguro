package com.pixseguro.transaction.service;

import com.pixseguro.transaction.model.Transaction;
import com.pixseguro.transaction.repository.TransactionRepository;
import common.dto.ReputationScoreResponse;
import common.dto.TransactionRequest;
import common.dto.TransactionResponse;
import common.enums.RiskLevel;
import common.exception.TransactionNotFoundException;
import common.exception.InvalidTransactionStateException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private static final Logger logger = LoggerFactory.getLogger(TransactionService.class);

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private WebClient.Builder webClientBuilder;

    @Value("${app.services.reputation-service.url}")
    private String reputationServiceUrl;

    public TransactionResponse processTransaction(TransactionRequest request) {
        logger.info("Processing transaction from {} to {} for amount {}",
                   request.getSenderId(), request.getRecipientId(), request.getAmount());

        // Create transaction entity
        Transaction transaction = new Transaction(
            request.getSenderId(),
            request.getRecipientId(),
            request.getAmount()
        );
        transaction.setDescription(request.getDescription());
        transaction.setPixKey(request.getPixKey());

        // Get reputation score for recipient
        ReputationScoreResponse reputationScore = getReputationScore(request.getRecipientId());

        // Calculate risk score and determine if transaction is suspicious
        int riskScore = calculateRiskScore(request, reputationScore);
        transaction.setRiskScore(riskScore);

        RiskLevel riskLevel = determineRiskLevel(riskScore);
        boolean isSuspicious = riskLevel == RiskLevel.HIGH;
        transaction.setIsSuspicious(isSuspicious);

        // Determine transaction status based on risk
        if (isSuspicious) {
            transaction.setStatus(Transaction.TransactionStatus.PENDING);
        } else if (riskLevel == RiskLevel.MEDIUM) {
            transaction.setStatus(Transaction.TransactionStatus.PENDING);
        } else {
            transaction.setStatus(Transaction.TransactionStatus.APPROVED);
            transaction.setProcessedAt(LocalDateTime.now());
        }

        // Save transaction
        transaction = transactionRepository.save(transaction);

        // Convert to response
        TransactionResponse response = convertToResponse(transaction);
        response.setRiskLevel(riskLevel);

        // Set appropriate message based on risk level
        if (riskLevel == RiskLevel.HIGH) {
            response.setMessage("ATENÇÃO: Destinatário possui histórico de denúncias. Transação bloqueada para análise.");
            response.setRequiresConfirmation(false);
        } else if (riskLevel == RiskLevel.MEDIUM) {
            response.setMessage("CUIDADO: Destinatário não possui histórico confiável. Deseja continuar?");
            response.setRequiresConfirmation(true);
        } else {
            response.setMessage("Transação aprovada.");
            response.setRequiresConfirmation(false);
        }

        logger.info("Transaction {} processed with status {} and risk level {}",
                   transaction.getId(), transaction.getStatus(), riskLevel);

        return response;
    }

    public TransactionResponse confirmTransaction(Long transactionId) {
        Optional<Transaction> optionalTransaction = transactionRepository.findById(transactionId);

        if (optionalTransaction.isEmpty()) {
            throw new TransactionNotFoundException("Transaction not found");
        }

        Transaction transaction = optionalTransaction.get();

        if (transaction.getStatus() != Transaction.TransactionStatus.PENDING) {
            throw new InvalidTransactionStateException("Transaction cannot be confirmed in current status: " + transaction.getStatus());
        }

        transaction.setStatus(Transaction.TransactionStatus.APPROVED);
        transaction.setProcessedAt(LocalDateTime.now());
        transaction = transactionRepository.save(transaction);

        TransactionResponse response = convertToResponse(transaction);
        response.setMessage("Transação confirmada e processada.");

        logger.info("Transaction {} confirmed by user", transactionId);

        return response;
    }

    public List<TransactionResponse> getTransactionsByUser(String userId) {
        List<Transaction> transactions = transactionRepository.findBySenderIdOrderByCreatedAtDesc(userId);
        return transactions.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getSuspiciousTransactions() {
        List<Transaction> transactions = transactionRepository.findByIsSuspiciousTrue();
        return transactions.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private ReputationScoreResponse getReputationScore(String recipientId) {
        try {
            WebClient webClient = webClientBuilder.build();
            return webClient.get()
                    .uri(reputationServiceUrl + "/reputation/" + recipientId)
                    .retrieve()
                    .bodyToMono(ReputationScoreResponse.class)
                    .block();
        } catch (Exception e) {
            logger.warn("Failed to get reputation score for {}: {}", recipientId, e.getMessage());
            // Return default score if service is unavailable
            return new ReputationScoreResponse(recipientId, 50, RiskLevel.MEDIUM);
        }
    }

    private int calculateRiskScore(TransactionRequest request, ReputationScoreResponse reputation) {
        int baseScore = 0;

        // Factor in reputation score (0-100, lower is riskier)
        if (reputation.getScore() != null) {
            baseScore += (100 - reputation.getScore());
        } else {
            baseScore += 50; // Default medium risk
        }

        // Factor in transaction amount
        BigDecimal amount = request.getAmount();
        if (amount.compareTo(new BigDecimal("1000")) > 0) {
            baseScore += 20;
        } else if (amount.compareTo(new BigDecimal("500")) > 0) {
            baseScore += 10;
        }

        // Check for frequent transactions from sender
        LocalDateTime since = LocalDateTime.now().minusHours(24);
        Long recentTransactionCount = transactionRepository.countBySenderIdSince(request.getSenderId(), since);
        if (recentTransactionCount > 10) {
            baseScore += 30;
        } else if (recentTransactionCount > 5) {
            baseScore += 15;
        }

        return Math.min(baseScore, 100);
    }

    private RiskLevel determineRiskLevel(int riskScore) {
        if (riskScore >= 70) {
            return RiskLevel.HIGH;
        } else if (riskScore >= 40) {
            return RiskLevel.MEDIUM;
        } else {
            return RiskLevel.LOW;
        }
    }

    private TransactionResponse convertToResponse(Transaction transaction) {
        TransactionResponse response = new TransactionResponse();
        response.setId(transaction.getId());
        response.setSenderId(transaction.getSenderId());
        response.setRecipientId(transaction.getRecipientId());
        response.setAmount(transaction.getAmount());
        response.setStatus(transaction.getStatus().toString());
        response.setCreatedAt(transaction.getCreatedAt());
        response.setProcessedAt(transaction.getProcessedAt());
        response.setRiskScore(transaction.getRiskScore());
        response.setIsSuspicious(transaction.getIsSuspicious());
        response.setDescription(transaction.getDescription());
        response.setPixKey(transaction.getPixKey());
        return response;
    }
}

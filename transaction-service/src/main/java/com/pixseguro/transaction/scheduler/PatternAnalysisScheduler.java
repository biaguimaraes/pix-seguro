package com.pixseguro.transaction.scheduler;

import com.pixseguro.transaction.model.Transaction;
import com.pixseguro.transaction.repository.TransactionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@ConditionalOnProperty(name = "app.pattern-analysis.enabled", havingValue = "true", matchIfMissing = true)
public class PatternAnalysisScheduler {

    private static final Logger logger = LoggerFactory.getLogger(PatternAnalysisScheduler.class);

    @Autowired
    private TransactionRepository transactionRepository;

    @Value("${app.pattern-analysis.time-window-hours:24}")
    private int timeWindowHours;

    @Value("${app.pattern-analysis.suspicious-transaction-threshold:5}")
    private int suspiciousTransactionThreshold;

    @Scheduled(fixedRateString = "${app.pattern-analysis.interval-minutes:5}000")
    public void analyzeTransactionPatterns() {
        logger.info("Starting pattern analysis for suspicious transactions");

        LocalDateTime since = LocalDateTime.now().minusHours(timeWindowHours);
        List<Transaction> recentTransactions = transactionRepository.findRecentTransactions(since);

        logger.info("Analyzing {} recent transactions", recentTransactions.size());

        // Analyze patterns
        analyzeFrequencyPatterns(recentTransactions);
        analyzeSimilarAmountPatterns(recentTransactions);
        analyzeRecipientPatterns(recentTransactions);

        logger.info("Pattern analysis completed");
    }

    private void analyzeFrequencyPatterns(List<Transaction> transactions) {
        // Group transactions by sender and count frequency
        Map<String, Long> senderFrequency = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getSenderId, Collectors.counting()));

        senderFrequency.entrySet().stream()
                .filter(entry -> entry.getValue() > suspiciousTransactionThreshold)
                .forEach(entry -> {
                    String senderId = entry.getKey();
                    Long count = entry.getValue();
                    logger.warn("Suspicious frequency pattern detected: Sender {} made {} transactions in {} hours", 
                               senderId, count, timeWindowHours);
                    
                    // Mark recent transactions from this sender as suspicious
                    markSenderTransactionsAsSuspicious(senderId, transactions);
                });
    }

    private void analyzeSimilarAmountPatterns(List<Transaction> transactions) {
        // Group transactions by amount and look for repeated amounts
        Map<BigDecimal, List<Transaction>> amountGroups = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getAmount));

        amountGroups.entrySet().stream()
                .filter(entry -> entry.getValue().size() >= 3) // 3 or more transactions with same amount
                .forEach(entry -> {
                    BigDecimal amount = entry.getKey();
                    List<Transaction> similarTransactions = entry.getValue();
                    
                    // Check if these are from different senders to different recipients
                    long uniqueSenders = similarTransactions.stream()
                            .map(Transaction::getSenderId)
                            .distinct()
                            .count();
                    
                    long uniqueRecipients = similarTransactions.stream()
                            .map(Transaction::getRecipientId)
                            .distinct()
                            .count();

                    if (uniqueSenders >= 2 && uniqueRecipients >= 2) {
                        logger.warn("Suspicious amount pattern detected: {} transactions of amount {} from {} senders to {} recipients", 
                                   similarTransactions.size(), amount, uniqueSenders, uniqueRecipients);
                        
                        // Mark these transactions as suspicious
                        markTransactionsAsSuspicious(similarTransactions);
                    }
                });
    }

    private void analyzeRecipientPatterns(List<Transaction> transactions) {
        // Group transactions by recipient and analyze patterns
        Map<String, List<Transaction>> recipientGroups = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getRecipientId));

        recipientGroups.entrySet().stream()
                .filter(entry -> entry.getValue().size() > suspiciousTransactionThreshold)
                .forEach(entry -> {
                    String recipientId = entry.getKey();
                    List<Transaction> recipientTransactions = entry.getValue();
                    
                    // Check if recipient is receiving from many different senders
                    long uniqueSenders = recipientTransactions.stream()
                            .map(Transaction::getSenderId)
                            .distinct()
                            .count();

                    if (uniqueSenders >= 3) {
                        logger.warn("Suspicious recipient pattern detected: Recipient {} received {} transactions from {} different senders", 
                                   recipientId, recipientTransactions.size(), uniqueSenders);
                        
                        // Mark recent transactions to this recipient as suspicious
                        markTransactionsAsSuspicious(recipientTransactions);
                    }
                });
    }

    private void markSenderTransactionsAsSuspicious(String senderId, List<Transaction> allTransactions) {
        List<Transaction> senderTransactions = allTransactions.stream()
                .filter(t -> t.getSenderId().equals(senderId))
                .filter(t -> !Boolean.TRUE.equals(t.getIsSuspicious()))
                .collect(Collectors.toList());

        markTransactionsAsSuspicious(senderTransactions);
    }

    private void markTransactionsAsSuspicious(List<Transaction> transactions) {
        transactions.forEach(transaction -> {
            if (!Boolean.TRUE.equals(transaction.getIsSuspicious())) {
                transaction.setIsSuspicious(true);
                transaction.setRiskScore(Math.max(transaction.getRiskScore() != null ? transaction.getRiskScore() : 0, 80));
                transactionRepository.save(transaction);
                
                logger.info("Marked transaction {} as suspicious due to pattern analysis", transaction.getId());
            }
        });
    }
}

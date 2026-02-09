import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionService } from '@/lib/api/services';
import { TransactionRequest, Transaction, TransactionResponse } from '@/types';

// Query keys
export const transactionKeys = {
  all: ['transactions'] as const,
  lists: () => [...transactionKeys.all, 'list'] as const,
  list: (filters: string) => [...transactionKeys.lists(), { filters }] as const,
  details: () => [...transactionKeys.all, 'detail'] as const,
  detail: (id: number) => [...transactionKeys.details(), id] as const,
  suspicious: () => [...transactionKeys.all, 'suspicious'] as const,
  userTransactions: (userId: string) => [...transactionKeys.all, 'user', userId] as const,
};

// Get user transactions
export function useUserTransactions(userId: string) {
  return useQuery({
    queryKey: transactionKeys.userTransactions(userId),
    queryFn: () => transactionService.getUserTransactions(userId),
    enabled: !!userId,
  });
}

// Get suspicious transactions
export function useSuspiciousTransactions() {
  return useQuery({
    queryKey: transactionKeys.suspicious(),
    queryFn: () => transactionService.getSuspiciousTransactions(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

// Get transaction by ID
export function useTransaction(transactionId: number) {
  return useQuery({
    queryKey: transactionKeys.detail(transactionId),
    queryFn: () => transactionService.getTransaction(transactionId),
    enabled: !!transactionId,
  });
}

// Process transaction mutation
export function useProcessTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TransactionRequest) => transactionService.processTransaction(data),
    onSuccess: () => {
      // Invalidate and refetch transactions
      queryClient.invalidateQueries({ queryKey: transactionKeys.all });
    },
  });
}

// Confirm transaction mutation
export function useConfirmTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (transactionId: number) => transactionService.confirmTransaction(transactionId),
    onSuccess: (data, transactionId) => {
      // Update the specific transaction in cache
      queryClient.invalidateQueries({ queryKey: transactionKeys.detail(transactionId) });
      queryClient.invalidateQueries({ queryKey: transactionKeys.all });
    },
  });
}

// Health check
export function useTransactionServiceHealth() {
  return useQuery({
    queryKey: ['transaction-service', 'health'],
    queryFn: () => transactionService.healthCheck(),
    refetchInterval: 60000, // Check every minute
    retry: 1,
  });
}

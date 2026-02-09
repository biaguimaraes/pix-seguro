import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reputationService } from '@/lib/api/services';

// Query keys
export const reputationKeys = {
  all: ['reputation'] as const,
  scores: () => [...reputationKeys.all, 'scores'] as const,
  score: (userId: string) => [...reputationKeys.scores(), userId] as const,
  verifiedSellers: () => [...reputationKeys.all, 'verified-sellers'] as const,
  highRisk: () => [...reputationKeys.all, 'high-risk'] as const,
};

// Get user reputation score
export function useReputationScore(userId: string) {
  return useQuery({
    queryKey: reputationKeys.score(userId),
    queryFn: () => reputationService.getReputationScore(userId),
    enabled: !!userId,
  });
}

// Get verified sellers
export function useVerifiedSellers() {
  return useQuery({
    queryKey: reputationKeys.verifiedSellers(),
    queryFn: () => reputationService.getVerifiedSellers(),
  });
}

// Get high-risk users
export function useHighRiskUsers() {
  return useQuery({
    queryKey: reputationKeys.highRisk(),
    queryFn: () => reputationService.getHighRiskUsers(),
    refetchInterval: 60000, // Refetch every minute
  });
}

// Update transaction stats mutation
export function useUpdateTransactionStats() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, successful }: { userId: string; successful: boolean }) =>
      reputationService.updateTransactionStats(userId, successful),
    onSuccess: (data, { userId }) => {
      // Invalidate the specific user's reputation
      queryClient.invalidateQueries({ queryKey: reputationKeys.score(userId) });
      queryClient.invalidateQueries({ queryKey: reputationKeys.highRisk() });
    },
  });
}

// Add report mutation
export function useAddReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => reputationService.addReport(userId),
    onSuccess: (data, userId) => {
      // Invalidate the specific user's reputation
      queryClient.invalidateQueries({ queryKey: reputationKeys.score(userId) });
      queryClient.invalidateQueries({ queryKey: reputationKeys.highRisk() });
    },
  });
}

// Add positive feedback mutation
export function useAddPositiveFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => reputationService.addPositiveFeedback(userId),
    onSuccess: (data, userId) => {
      // Invalidate the specific user's reputation
      queryClient.invalidateQueries({ queryKey: reputationKeys.score(userId) });
    },
  });
}

// Verify as seller mutation
export function useVerifyAsSeller() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => reputationService.verifyAsSeller(userId),
    onSuccess: (data, userId) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: reputationKeys.score(userId) });
      queryClient.invalidateQueries({ queryKey: reputationKeys.verifiedSellers() });
    },
  });
}

// Health check
export function useReputationServiceHealth() {
  return useQuery({
    queryKey: ['reputation-service', 'health'],
    queryFn: () => reputationService.healthCheck(),
    refetchInterval: 60000, // Check every minute
    retry: 1,
  });
}

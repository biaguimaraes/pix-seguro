import {
  transactionClient,
  reputationClient,
  reportClient,
  simulatorClient,
} from './client';
import {
  Transaction,
  TransactionRequest,
  TransactionResponse,
  ReputationProfile,
  ReputationScoreResponse,
  Report,
  ReportRequest,
  SimulationRequest,
  SimulationAnswerRequest,
  SimulationResponse,
  SimulationSession,
  ApiResponse,
  PaginatedResponse,
} from '@/types';

// Transaction Service
export const transactionService = {
  // Process a new transaction
  processTransaction: (data: TransactionRequest): Promise<ApiResponse<TransactionResponse>> =>
    transactionClient.post('/transactions', data),

  // Confirm a pending transaction
  confirmTransaction: (transactionId: number): Promise<ApiResponse<TransactionResponse>> =>
    transactionClient.post(`/transactions/${transactionId}/confirm`),

  // Get user transactions
  getUserTransactions: (userId: string): Promise<ApiResponse<Transaction[]>> =>
    transactionClient.get(`/transactions/user/${userId}`),

  // Get suspicious transactions
  getSuspiciousTransactions: (): Promise<ApiResponse<Transaction[]>> =>
    transactionClient.get('/transactions/suspicious'),

  // Get transaction by ID
  getTransaction: (transactionId: number): Promise<ApiResponse<Transaction>> =>
    transactionClient.get(`/transactions/${transactionId}`),

  // Health check
  healthCheck: (): Promise<ApiResponse<any>> =>
    transactionClient.get('/actuator/health'),
};

// Reputation Service
export const reputationService = {
  // Get user reputation score
  getReputationScore: (userId: string): Promise<ApiResponse<ReputationScoreResponse>> =>
    reputationClient.get(`/reputation/${userId}`),

  // Update transaction statistics
  updateTransactionStats: (userId: string, successful: boolean): Promise<ApiResponse<void>> =>
    reputationClient.post(`/reputation/${userId}/transaction?successful=${successful}`),

  // Add report against user
  addReport: (userId: string): Promise<ApiResponse<void>> =>
    reputationClient.post(`/reputation/${userId}/report`),

  // Add positive feedback
  addPositiveFeedback: (userId: string): Promise<ApiResponse<void>> =>
    reputationClient.post(`/reputation/${userId}/positive-feedback`),

  // Verify user as seller
  verifyAsSeller: (userId: string): Promise<ApiResponse<void>> =>
    reputationClient.post(`/reputation/${userId}/verify-seller`),

  // Get verified sellers
  getVerifiedSellers: (): Promise<ApiResponse<ReputationScoreResponse[]>> =>
    reputationClient.get('/reputation/verified-sellers'),

  // Get high-risk users
  getHighRiskUsers: (): Promise<ApiResponse<ReputationScoreResponse[]>> =>
    reputationClient.get('/reputation/high-risk'),

  // Health check
  healthCheck: (): Promise<ApiResponse<any>> =>
    reputationClient.get('/actuator/health'),
};

// Report Service
export const reportService = {
  // Create a new report
  createReport: (reportedUserId: string, data: ReportRequest): Promise<ApiResponse<Report>> =>
    reportClient.post(`/reports?reportedUserId=${reportedUserId}`, data),

  // Get pending reports
  getPendingReports: (): Promise<ApiResponse<Report[]>> =>
    reportClient.get('/reports/pending'),

  // Get high priority reports
  getHighPriorityReports: (): Promise<ApiResponse<Report[]>> =>
    reportClient.get('/reports/high-priority'),

  // Get reports by user
  getReportsByUser: (userId: string): Promise<ApiResponse<Report[]>> =>
    reportClient.get(`/reports/user/${userId}`),

  // Get reports by reporter
  getReportsByReporter: (reporterId: string): Promise<ApiResponse<Report[]>> =>
    reportClient.get(`/reports/reporter/${reporterId}`),

  // Get reports by transaction
  getReportsByTransaction: (transactionId: number): Promise<ApiResponse<Report[]>> =>
    reportClient.get(`/reports/transaction/${transactionId}`),

  // Update report status
  updateReportStatus: (reportId: number, status: string, notes?: string): Promise<ApiResponse<Report>> =>
    reportClient.put(`/reports/${reportId}/status`, { status, investigationNotes: notes }),

  // Resolve report
  resolveReport: (reportId: number, resolution: string): Promise<ApiResponse<Report>> =>
    reportClient.put(`/reports/${reportId}/resolve`, { resolution }),

  // Escalate overdue reports
  escalateOverdueReports: (): Promise<ApiResponse<void>> =>
    reportClient.post('/reports/escalate-overdue'),

  // Health check
  healthCheck: (): Promise<ApiResponse<any>> =>
    reportClient.get('/actuator/health'),
};

// Simulator Service
export const simulatorService = {
  // Start a new simulation
  startSimulation: (data: SimulationRequest): Promise<ApiResponse<SimulationResponse>> =>
    simulatorClient.post('/simulator/start', data),

  // Submit answer to simulation
  submitAnswer: (data: SimulationAnswerRequest): Promise<ApiResponse<SimulationResponse>> =>
    simulatorClient.post('/simulator/answer', data),

  // Get user simulation history
  getSimulationHistory: (userId: string): Promise<ApiResponse<SimulationSession[]>> =>
    simulatorClient.get(`/simulator/history/${userId}`),

  // Send feedback for simulation
  sendFeedback: (sessionId: number, feedback: { rating: number; comment?: string; suggestions?: string }): Promise<ApiResponse<void>> =>
    simulatorClient.post(`/simulator/feedback/${sessionId}`, feedback),

  // Abandon simulation session
  abandonSession: (sessionId: number): Promise<ApiResponse<void>> =>
    simulatorClient.post(`/simulator/abandon/${sessionId}`),

  // Expire old sessions
  expireSessions: (): Promise<ApiResponse<void>> =>
    simulatorClient.post('/simulator/expire-sessions'),

  // Health check
  healthCheck: (): Promise<ApiResponse<any>> =>
    simulatorClient.get('/actuator/health'),
};

// Combined service for dashboard data
export const dashboardService = {
  // Get all dashboard metrics
  getDashboardMetrics: async () => {
    try {
      const [transactions, reputation, reports, simulator] = await Promise.allSettled([
        transactionService.getSuspiciousTransactions(),
        reputationService.getHighRiskUsers(),
        reportService.getPendingReports(),
        simulatorService.expireSessions(), // This will be replaced with actual metrics endpoint
      ]);

      return {
        success: true,
        data: {
          transactionMetrics: {
            total: 0, // Will be populated from actual data
            suspicious: transactions.status === 'fulfilled' ? transactions.value.data?.length || 0 : 0,
            blocked: 0,
            successRate: 0,
          },
          reputationStats: {
            highRiskUsers: reputation.status === 'fulfilled' ? reputation.value.data?.length || 0 : 0,
            verifiedSellers: 0,
            averageScore: 0,
          },
          reportMetrics: {
            pending: reports.status === 'fulfilled' ? reports.value.data?.length || 0 : 0,
            critical: 0,
            resolved: 0,
            escalated: 0,
          },
          simulatorStats: {
            activeUsers: 0,
            completionRate: 0,
            averageScore: 0,
          },
        },
      };
    } catch (error) {
      return {
        success: false,
        error: 'Erro ao carregar métricas do dashboard',
      };
    }
  },

  // Check all services health
  checkServicesHealth: async () => {
    const services = [
      { name: 'Transaction', check: transactionService.healthCheck },
      { name: 'Reputation', check: reputationService.healthCheck },
      { name: 'Report', check: reportService.healthCheck },
      { name: 'Simulator', check: simulatorService.healthCheck },
    ];

    const results = await Promise.allSettled(
      services.map(service => service.check())
    );

    return services.map((service, index) => ({
      name: service.name,
      healthy: results[index].status === 'fulfilled' && 
               (results[index] as PromiseFulfilledResult<any>).value.success,
      status: results[index].status === 'fulfilled' 
        ? (results[index] as PromiseFulfilledResult<any>).value.data
        : (results[index] as PromiseRejectedResult).reason,
    }));
  },
};

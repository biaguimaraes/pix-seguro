// Base types
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  success: boolean;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Transaction types
export interface Transaction {
  id: number;
  senderId: string;
  recipientId: string;
  amount: number;
  description?: string;
  pixKey?: string;
  status: TransactionStatus;
  riskScore?: number;
  isSuspicious: boolean;
  createdAt: string;
  processedAt?: string;
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface TransactionRequest {
  senderId: string;
  recipientId: string;
  amount: number;
  description?: string;
  pixKey?: string;
}

export interface TransactionResponse extends Transaction {
  riskLevel?: RiskLevel;
  message?: string;
  requiresConfirmation?: boolean;
}

// Reputation types
export interface ReputationProfile {
  id: number;
  userId: string;
  score: number;
  totalTransactions: number;
  successfulTransactions: number;
  reportCount: number;
  isVerifiedSeller: boolean;
  positiveFeedbackCount: number;
  negativeFeedbackCount: number;
  accountAgeDays: number;
  lastTransactionDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReputationScoreResponse {
  userId: string;
  score: number;
  riskLevel: RiskLevel;
  isVerifiedSeller: boolean;
  totalTransactions: number;
  successRate: number;
  accountAge: number;
  lastActivity?: string;
}

// Report types
export interface Report {
  id: number;
  transactionId: number;
  reporterId: string;
  reportedUserId: string;
  reason: string;
  description?: string;
  evidenceUrl?: string;
  status: ReportStatus;
  priority: ReportPriority;
  createdAt: string;
  updatedAt: string;
  investigatedAt?: string;
  investigatorId?: string;
  investigationNotes?: string;
  resolution?: string;
  autoFrozen: boolean;
}

export enum ReportStatus {
  PENDING = 'PENDING',
  INVESTIGATING = 'INVESTIGATING',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED',
  ESCALATED = 'ESCALATED',
}

export enum ReportPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface ReportRequest {
  transactionId: number;
  reporterId: string;
  reason: string;
  description?: string;
  evidenceUrl?: string;
}

// Simulator types
export interface SimulationScenario {
  id: number;
  title: string;
  description: string;
  fraudType: FraudType;
  difficultyLevel: DifficultyLevel;
  riskLevel: number;
  correctAction: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  warningSignals: string[];
  preventionTips: string[];
}

export enum FraudType {
  FAKE_PURCHASE = 'FAKE_PURCHASE',
  PHISHING = 'PHISHING',
  SOCIAL_ENGINEERING = 'SOCIAL_ENGINEERING',
  FAKE_EMERGENCY = 'FAKE_EMERGENCY',
  INVESTMENT_SCAM = 'INVESTMENT_SCAM',
  ROMANCE_SCAM = 'ROMANCE_SCAM',
  FAKE_PRIZE = 'FAKE_PRIZE',
  ACCOUNT_TAKEOVER = 'ACCOUNT_TAKEOVER',
}

export enum DifficultyLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export interface SimulationSession {
  id: number;
  userId: string;
  scenarioId: number;
  sessionStatus: SessionStatus;
  isCorrect?: boolean;
  score?: number;
  timeTakenSeconds?: number;
  selectedOptionIndex?: number;
  userAction?: string;
  startedAt: string;
  completedAt?: string;
}

export enum SessionStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  ABANDONED = 'ABANDONED',
}

export interface SimulationRequest {
  userId: string;
  difficultyLevel: DifficultyLevel;
  fraudType?: FraudType;
}

export interface SimulationAnswerRequest {
  sessionId: number;
  selectedOptionIndex: number;
  userAction: string;
}

export interface SimulationResponse {
  sessionId: number;
  scenario: SimulationScenario;
  isCorrect?: boolean;
  score?: number;
  feedback?: string;
  explanation?: string;
  completed: boolean;
}

// Dashboard types
export interface DashboardMetrics {
  transactionMetrics: {
    total: number;
    suspicious: number;
    blocked: number;
    successRate: number;
  };
  reputationStats: {
    highRiskUsers: number;
    verifiedSellers: number;
    averageScore: number;
  };
  reportMetrics: {
    pending: number;
    critical: number;
    resolved: number;
    escalated: number;
  };
  simulatorStats: {
    activeUsers: number;
    completionRate: number;
    averageScore: number;
  };
}

// User types
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  lastLogin?: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  ANALYST = 'ANALYST',
  OPERATOR = 'OPERATOR',
  USER = 'USER',
}

// Navigation types
export interface NavItem {
  title: string;
  href: string;
  icon?: string;
  badge?: string | number;
  children?: NavItem[];
}

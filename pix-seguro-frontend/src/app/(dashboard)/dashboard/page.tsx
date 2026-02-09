'use client';

import React from 'react';
import Link from 'next/link';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Shield,
  AlertTriangle,
  TrendingUp,
  Users,
  CreditCard,
  Eye,
  CheckCircle,
  XCircle,
  Send,
  Download,
  QrCode,
  History,
  DollarSign,
  Activity,
  BarChart3,
} from 'lucide-react';

interface DashboardStats {
  totalTransactions: number;
  suspiciousTransactions: number;
  blockedTransactions: number;
  activeUsers: number;
  riskScore: number;
  detectionRate: number;
  totalVolume: number;
  pixTransactions: number;
}

interface RecentTransaction {
  id: string;
  amount: number;
  sender: string;
  recipient: string;
  status: 'completed' | 'suspicious' | 'blocked';
  timestamp: string;
  riskLevel: 'low' | 'medium' | 'high';
  type: 'pix' | 'transfer' | 'payment';
}

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
}

const mockStats: DashboardStats = {
  totalTransactions: 15420,
  suspiciousTransactions: 234,
  blockedTransactions: 45,
  activeUsers: 8932,
  riskScore: 2.3,
  detectionRate: 94.7,
  totalVolume: 12500000,
  pixTransactions: 8945,
};

const mockRecentTransactions: RecentTransaction[] = [
  {
    id: '1',
    amount: 1500.0,
    sender: 'Beatriz Guimarães',
    recipient: 'Maria Santos',
    status: 'suspicious',
    timestamp: '2024-01-15T14:30:00Z',
    riskLevel: 'high',
    type: 'pix',
  },
  {
    id: '2',
    amount: 250.0,
    sender: 'Pedro Costa',
    recipient: 'Ana Oliveira',
    status: 'completed',
    timestamp: '2024-01-15T14:25:00Z',
    riskLevel: 'low',
    type: 'pix',
  },
  {
    id: '3',
    amount: 5000.0,
    sender: 'Carlos Mendes',
    recipient: 'Empresa XYZ',
    status: 'blocked',
    timestamp: '2024-01-15T14:20:00Z',
    riskLevel: 'high',
    type: 'transfer',
  },
];

const quickActions: QuickAction[] = [
  {
    title: 'Enviar PIX',
    description: 'Transferência instantânea',
    href: '/pix/send',
    icon: Send,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  {
    title: 'Receber PIX',
    description: 'Gerar QR Code',
    href: '/pix/receive',
    icon: Download,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
  },
  {
    title: 'Ler QR Code',
    description: 'Escanear código',
    href: '/pix/qrcode',
    icon: QrCode,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
  },
  {
    title: 'Histórico',
    description: 'Ver transações',
    href: '/pix/history',
    icon: History,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
  },
];

export default function DashboardPage() {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Concluída</Badge>;
      case 'suspicious':
        return (
          <Badge className="bg-yellow-100 text-yellow-800">Suspeita</Badge>
        );
      case 'blocked':
        return <Badge className="bg-red-100 text-red-800">Bloqueada</Badge>;
      default:
        return <Badge variant="secondary">Desconhecida</Badge>;
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'low':
        return <Badge className="bg-green-100 text-green-800">Baixo</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800">Médio</Badge>;
      case 'high':
        return <Badge className="bg-red-100 text-red-800">Alto</Badge>;
      default:
        return <Badge variant="secondary">-</Badge>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-red-600">
              Dashboard PIX Seguro
            </h1>
            <p className="text-muted-foreground">
              Internet Banking • Sistema de Prevenção a Fraudes
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className="flex items-center space-x-1 bg-green-100 text-green-800">
              <Activity className="h-3 w-3" />
              <span>Sistema Online</span>
            </Badge>
            <Badge className="bg-blue-100 text-blue-800">
              Última atualização: {new Date().toLocaleTimeString('pt-BR')}
            </Badge>
          </div>
        </div>

        {/* PIX Quick Actions */}
        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-blue-800">
              <CreditCard className="h-5 w-5" />
              <span>PIX - Ações Rápidas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              {quickActions.map(action => {
                const IconComponent = action.icon;
                return (
                  <Link key={action.title} href={action.href}>
                    <div className="group cursor-pointer rounded-lg border bg-white p-4 transition-shadow hover:shadow-md">
                      <div className="flex flex-col items-center space-y-2 text-center">
                        <div
                          className={`h-10 w-10 ${action.bgColor} flex items-center justify-center rounded-lg transition-transform group-hover:scale-110`}
                        >
                          <IconComponent
                            className={`h-5 w-5 ${action.color}`}
                          />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold">
                            {action.title}
                          </h3>
                          <p className="text-xs text-gray-600">
                            {action.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Main Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Transações Hoje
                  </p>
                  <p className="text-2xl font-bold">
                    {mockStats.totalTransactions.toLocaleString()}
                  </p>
                  <div className="mt-1 flex items-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-xs text-green-600">
                      +12.5% vs ontem
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Volume Total
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(mockStats.totalVolume)}
                  </p>
                  <div className="mt-1 flex items-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-xs text-green-600">
                      +8.3% vs ontem
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Transações Suspeitas
                  </p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {mockStats.suspiciousTransactions}
                  </p>
                  <div className="mt-1 flex items-center space-x-1">
                    <span className="text-xs text-gray-500">
                      {(
                        (mockStats.suspiciousTransactions /
                          mockStats.totalTransactions) *
                        100
                      ).toFixed(1)}
                      % do total
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                  <Shield className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Taxa de Detecção
                  </p>
                  <p className="text-2xl font-bold text-red-600">
                    {mockStats.detectionRate}%
                  </p>
                  <div className="mt-1 flex items-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-xs text-green-600">
                      +2.1% vs ontem
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Transactions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Transações Recentes</span>
              </CardTitle>
              <Link href="/transactions">
                <Button variant="outline" size="sm">
                  Ver Todas
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {mockRecentTransactions.length === 0 ? (
                <div className="py-8 text-center">
                  <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-semibold text-gray-600">
                    Nenhuma transação recente
                  </h3>
                </div>
              ) : (
                <div className="space-y-4">
                  {mockRecentTransactions.map(transaction => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${
                            transaction.status === 'completed'
                              ? 'bg-green-100 text-green-600'
                              : transaction.status === 'suspicious'
                                ? 'bg-yellow-100 text-yellow-600'
                                : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {transaction.status === 'completed' ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : transaction.status === 'suspicious' ? (
                            <AlertTriangle className="h-4 w-4" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {transaction.sender} → {transaction.recipient}
                          </p>
                          <div className="flex items-center space-x-2">
                            <p className="text-xs text-gray-500">
                              {formatTime(transaction.timestamp)}
                            </p>
                            {getStatusBadge(transaction.status)}
                            {getRiskBadge(transaction.riskLevel)}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm font-semibold">
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* System Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Status do Sistema</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg bg-green-50 p-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">Sistema PIX</p>
                      <p className="text-sm text-green-700">
                        Operando normalmente
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Online</Badge>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-green-50 p-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">
                        Detecção de Fraudes
                      </p>
                      <p className="text-sm text-green-700">
                        Todos os serviços ativos
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Ativo</Badge>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-blue-50 p-3">
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-blue-900">Monitoramento</p>
                      <p className="text-sm text-blue-700">
                        Análise em tempo real
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">Ativo</Badge>
                </div>

                <div className="border-t pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center">
                      <p className="text-gray-600">Uptime</p>
                      <p className="font-semibold text-green-600">99.9%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-600">Latência</p>
                      <p className="font-semibold text-blue-600">0.3s</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Acesso Rápido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <Link href="/transactions/suspicious">
                <div className="cursor-pointer rounded-lg border p-4 transition-shadow hover:shadow-md">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="text-sm font-medium">
                        Transações Suspeitas
                      </p>
                      <p className="text-xs text-gray-500">Revisar alertas</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link href="/reputation">
                <div className="cursor-pointer rounded-lg border p-4 transition-shadow hover:shadow-md">
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium">Reputação</p>
                      <p className="text-xs text-gray-500">
                        Gerenciar usuários
                      </p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link href="/reports">
                <div className="cursor-pointer rounded-lg border p-4 transition-shadow hover:shadow-md">
                  <div className="flex items-center space-x-3">
                    <Eye className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="text-sm font-medium">Denúncias</p>
                      <p className="text-xs text-gray-500">Revisar casos</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link href="/analytics">
                <div className="cursor-pointer rounded-lg border p-4 transition-shadow hover:shadow-md">
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium">Relatórios</p>
                      <p className="text-xs text-gray-500">Ver métricas</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

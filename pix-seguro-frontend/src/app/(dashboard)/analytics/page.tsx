'use client';

import React from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Shield,
  AlertTriangle,
  Download,
  Calendar,
  Filter,
  RefreshCw,
  Eye,
  DollarSign,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface MetricCard {
  title: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface ChartData {
  period: string;
  transactions: number;
  frauds: number;
  blocked: number;
}

const mockMetrics: MetricCard[] = [
  {
    title: 'Transações Totais',
    value: '45.2K',
    change: 12.5,
    trend: 'up',
    icon: BarChart3,
    color: 'text-blue-600',
  },
  {
    title: 'Fraudes Detectadas',
    value: '234',
    change: -8.2,
    trend: 'down',
    icon: Shield,
    color: 'text-green-600',
  },
  {
    title: 'Taxa de Detecção',
    value: '94.7%',
    change: 2.1,
    trend: 'up',
    icon: Eye,
    color: 'text-purple-600',
  },
  {
    title: 'Valor Protegido',
    value: 'R$ 2.8M',
    change: 15.3,
    trend: 'up',
    icon: DollarSign,
    color: 'text-yellow-600',
  },
  {
    title: 'Usuários Ativos',
    value: '12.8K',
    change: 5.7,
    trend: 'up',
    icon: Users,
    color: 'text-indigo-600',
  },
  {
    title: 'Alertas Críticos',
    value: '18',
    change: -22.4,
    trend: 'down',
    icon: AlertTriangle,
    color: 'text-red-600',
  },
];

const mockChartData: ChartData[] = [
  { period: 'Jan', transactions: 3200, frauds: 45, blocked: 42 },
  { period: 'Fev', transactions: 3800, frauds: 52, blocked: 48 },
  { period: 'Mar', transactions: 4100, frauds: 38, blocked: 36 },
  { period: 'Abr', transactions: 4500, frauds: 41, blocked: 39 },
  { period: 'Mai', transactions: 4200, frauds: 35, blocked: 33 },
  { period: 'Jun', transactions: 4800, frauds: 29, blocked: 28 },
];

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = React.useState('30d');
  const [isLoading, setIsLoading] = React.useState(false);

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  const exportReport = () => {
    // Simula a exportação de relatório
    const csvContent = mockChartData.map(data => 
      `${data.period},${data.transactions},${data.frauds},${data.blocked}`
    ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relatorio-analytics.csv';
    a.click();
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <div className="h-4 w-4" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics & Relatórios</h1>
            <p className="text-muted-foreground">
              Acompanhe métricas e tendências do sistema de prevenção a fraudes
            </p>
          </div>
          <div className="flex space-x-2">
            <Button onClick={refreshData} variant="outline" disabled={isLoading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            <Button onClick={exportReport} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium">Período:</span>
              </div>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Últimos 7 dias</SelectItem>
                  <SelectItem value="30d">Últimos 30 dias</SelectItem>
                  <SelectItem value="90d">Últimos 90 dias</SelectItem>
                  <SelectItem value="1y">Último ano</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-3 w-3" />
                Filtros Avançados
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Metrics Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mockMetrics.map((metric) => {
            const IconComponent = metric.icon;
            return (
              <Card key={metric.title}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                      <p className="text-2xl font-bold">{metric.value}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        {getTrendIcon(metric.trend)}
                        <span className={`text-sm font-medium ${getTrendColor(metric.trend)}`}>
                          {metric.change > 0 ? '+' : ''}{metric.change}%
                        </span>
                        <span className="text-xs text-gray-500">vs período anterior</span>
                      </div>
                    </div>
                    <div className={`h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center`}>
                      <IconComponent className={`h-6 w-6 ${metric.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Transaction Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Tendências de Transações</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Placeholder para gráfico - em produção seria um componente de gráfico real */}
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Gráfico de Transações</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Mostra volume de transações vs fraudes detectadas
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mx-auto mb-1"></div>
                    <p className="text-gray-600">Transações</p>
                    <p className="font-semibold">45.2K</p>
                  </div>
                  <div className="text-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full mx-auto mb-1"></div>
                    <p className="text-gray-600">Fraudes</p>
                    <p className="font-semibold">234</p>
                  </div>
                  <div className="text-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-1"></div>
                    <p className="text-gray-600">Bloqueadas</p>
                    <p className="font-semibold">221</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fraud Detection Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Performance de Detecção</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <Shield className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Gráfico de Performance</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Taxa de detecção ao longo do tempo
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Taxa de Detecção</span>
                    <Badge className="bg-green-100 text-green-800">94.7%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Falsos Positivos</span>
                    <Badge className="bg-yellow-100 text-yellow-800">2.1%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Tempo Médio de Resposta</span>
                    <Badge className="bg-blue-100 text-blue-800">0.3s</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Reports */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Relatórios Detalhados</span>
              </div>
              <Button variant="outline" size="sm">
                Ver Todos
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center space-x-3 mb-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold">Usuários</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Análise detalhada do comportamento dos usuários
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Ativos:</span>
                  <span className="font-medium">12.8K</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Suspeitos:</span>
                  <span className="font-medium text-yellow-600">45</span>
                </div>
              </div>

              <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center space-x-3 mb-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <h3 className="font-semibold">Fraudes</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Tipos e padrões de fraudes detectadas
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">PIX:</span>
                  <span className="font-medium">156</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Phishing:</span>
                  <span className="font-medium text-red-600">78</span>
                </div>
              </div>

              <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center space-x-3 mb-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold">Financeiro</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Valores transacionados e protegidos
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Volume:</span>
                  <span className="font-medium">R$ 15.2M</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Protegido:</span>
                  <span className="font-medium text-green-600">R$ 2.8M</span>
                </div>
              </div>

              <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center space-x-3 mb-2">
                  <Shield className="h-5 w-5 text-purple-600" />
                  <h3 className="font-semibold">Segurança</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Métricas de segurança e proteção
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Bloqueios:</span>
                  <span className="font-medium">221</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Eficácia:</span>
                  <span className="font-medium text-purple-600">94.7%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5" />
              <span>Atividade Recente</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <div>
                    <p className="font-medium text-red-900">Fraude detectada</p>
                    <p className="text-sm text-red-700">Tentativa de PIX fraudulento bloqueada</p>
                  </div>
                </div>
                <span className="text-xs text-red-600">há 2 min</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Shield className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-900">Sistema atualizado</p>
                    <p className="text-sm text-green-700">Novos padrões de detecção implementados</p>
                  </div>
                </div>
                <span className="text-xs text-green-600">há 15 min</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-blue-900">Novo usuário verificado</p>
                    <p className="text-sm text-blue-700">Processo de KYC concluído com sucesso</p>
                  </div>
                </div>
                <span className="text-xs text-blue-600">há 1h</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

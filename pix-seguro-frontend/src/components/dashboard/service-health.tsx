'use client';

import React from 'react';
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTransactionServiceHealth } from '@/hooks/use-transactions';
import { useReputationServiceHealth } from '@/hooks/use-reputation';

interface ServiceStatus {
  name: string;
  url: string;
  healthy: boolean;
  loading: boolean;
  error?: string;
  lastCheck?: Date;
}

export function ServiceHealthMonitor() {
  const { data: transactionHealth, isLoading: transactionLoading, refetch: refetchTransaction } = useTransactionServiceHealth();
  const { data: reputationHealth, isLoading: reputationLoading, refetch: refetchReputation } = useReputationServiceHealth();

  const services: ServiceStatus[] = [
    {
      name: 'Transaction Service',
      url: process.env.NEXT_PUBLIC_TRANSACTION_SERVICE_URL || 'http://localhost:8081',
      healthy: transactionHealth?.success ?? false,
      loading: transactionLoading,
      error: transactionHealth?.error,
      lastCheck: new Date(),
    },
    {
      name: 'Reputation Service',
      url: process.env.NEXT_PUBLIC_REPUTATION_SERVICE_URL || 'http://localhost:8082',
      healthy: reputationHealth?.success ?? false,
      loading: reputationLoading,
      error: reputationHealth?.error,
      lastCheck: new Date(),
    },
    {
      name: 'Report Service',
      url: process.env.NEXT_PUBLIC_REPORT_SERVICE_URL || 'http://localhost:8083',
      healthy: false, // Will be implemented when we add the hook
      loading: false,
      error: 'Health check not implemented',
      lastCheck: new Date(),
    },
    {
      name: 'Simulator Service',
      url: process.env.NEXT_PUBLIC_SIMULATOR_SERVICE_URL || 'http://localhost:8084',
      healthy: false, // Will be implemented when we add the hook
      loading: false,
      error: 'Health check not implemented',
      lastCheck: new Date(),
    },
  ];

  const handleRefreshAll = () => {
    refetchTransaction();
    refetchReputation();
  };

  const getStatusIcon = (service: ServiceStatus) => {
    if (service.loading) {
      return <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />;
    }
    if (service.healthy) {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
    return <XCircle className="h-4 w-4 text-red-600" />;
  };

  const getStatusBadge = (service: ServiceStatus) => {
    if (service.loading) {
      return <Badge variant="info">Verificando...</Badge>;
    }
    if (service.healthy) {
      return <Badge variant="success">Online</Badge>;
    }
    return <Badge variant="destructive">Offline</Badge>;
  };

  const healthyCount = services.filter(s => s.healthy).length;
  const totalCount = services.length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-blue-600" />
            <span>Status dos Microsserviços</span>
            <Badge variant={healthyCount === totalCount ? 'success' : 'warning'}>
              {healthyCount}/{totalCount}
            </Badge>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshAll}
            disabled={transactionLoading || reputationLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {services.map((service) => (
          <div key={service.name} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {getStatusIcon(service)}
              <div>
                <p className="font-medium">{service.name}</p>
                <p className="text-xs text-muted-foreground">{service.url}</p>
                {service.error && (
                  <p className="text-xs text-red-600">{service.error}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              {getStatusBadge(service)}
              {service.lastCheck && (
                <p className="text-xs text-muted-foreground mt-1">
                  Última verificação: {service.lastCheck.toLocaleTimeString('pt-BR')}
                </p>
              )}
            </div>
          </div>
        ))}
        
        {healthyCount < totalCount && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                Alguns serviços estão indisponíveis. Verifique se os microsserviços estão rodando.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

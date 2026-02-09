'use client';

import React from 'react';
import { CreditCard, AlertTriangle, Filter, Download } from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSuspiciousTransactions } from '@/hooks/use-transactions';
import { formatCurrency, formatRelativeTime, getStatusColor, getStatusText } from '@/lib/utils';

export default function TransactionsPage() {
  const { data: suspiciousTransactions, isLoading } = useSuspiciousTransactions();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredTransactions = React.useMemo(() => {
    if (!suspiciousTransactions?.data) return [];
    
    return suspiciousTransactions.data.filter(transaction =>
      transaction.senderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.recipientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.id.toString().includes(searchTerm)
    );
  }, [suspiciousTransactions?.data, searchTerm]);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transações</h1>
            <p className="text-muted-foreground">
              Monitore e analise todas as transações do sistema
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Filtros
            </Button>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <Input
                  placeholder="Buscar por ID, remetente ou destinatário..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button>Buscar</Button>
            </div>
          </CardContent>
        </Card>

        {/* Transactions List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <span>Transações Suspeitas</span>
              <Badge variant="warning">
                {filteredTransactions.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-muted rounded-lg" />
                  </div>
                ))}
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="text-center py-8">
                <CreditCard className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-semibold text-muted-foreground">
                  Nenhuma transação encontrada
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {searchTerm ? 'Tente ajustar os filtros de busca.' : 'Não há transações suspeitas no momento.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <CreditCard className="h-5 w-5 text-primary" />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-medium">Transação #{transaction.id}</p>
                          <Badge
                            className={getStatusColor(transaction.status)}
                          >
                            {getStatusText(transaction.status)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {transaction.senderId} → {transaction.recipientId}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatRelativeTime(transaction.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(transaction.amount)}
                      </p>
                      {transaction.riskScore && (
                        <p className="text-sm text-muted-foreground">
                          Risco: {transaction.riskScore}%
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

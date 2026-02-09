'use client';

import React from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
  Download,
  Search,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PixTransaction {
  id: string;
  type: 'sent' | 'received';
  amount: number;
  pixKey: string;
  recipientName?: string;
  senderName?: string;
  description?: string;
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  timestamp: string;
  transactionId: string;
}

const mockTransactions: PixTransaction[] = [
  {
    id: '1',
    type: 'sent',
    amount: 150.0,
    pixKey: 'beatriz.guimaraes@email.com',
    recipientName: 'Beatriz Guimarães',
    description: 'Pagamento de serviços',
    status: 'completed',
    timestamp: '2024-01-15T14:30:00Z',
    transactionId: 'PIX123456789',
  },
  {
    id: '2',
    type: 'received',
    amount: 75.5,
    pixKey: '123.456.789-00',
    senderName: 'Maria Santos',
    description: 'Transferência',
    status: 'completed',
    timestamp: '2024-01-15T10:15:00Z',
    transactionId: 'PIX987654321',
  },
  {
    id: '3',
    type: 'sent',
    amount: 200.0,
    pixKey: '(11) 99999-9999',
    recipientName: 'Pedro Costa',
    description: 'Pagamento de produto',
    status: 'pending',
    timestamp: '2024-01-15T09:45:00Z',
    transactionId: 'PIX456789123',
  },
  {
    id: '4',
    type: 'sent',
    amount: 50.0,
    pixKey: 'ana.oliveira@email.com',
    recipientName: 'Ana Oliveira',
    description: 'Divisão de conta',
    status: 'failed',
    timestamp: '2024-01-14T18:20:00Z',
    transactionId: 'PIX789123456',
  },
  {
    id: '5',
    type: 'received',
    amount: 300.0,
    pixKey: '987.654.321-00',
    senderName: 'Carlos Mendes',
    description: 'Pagamento de freelance',
    status: 'completed',
    timestamp: '2024-01-14T16:10:00Z',
    transactionId: 'PIX321654987',
  },
];

export default function PixHistoryPage() {
  const [transactions] = React.useState(mockTransactions);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [typeFilter, setTypeFilter] = React.useState<string>('all');
  const [dateFilter, setDateFilter] = React.useState<string>('all');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'cancelled':
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Concluído';
      case 'pending':
        return 'Pendente';
      case 'failed':
        return 'Falhou';
      case 'cancelled':
        return 'Cancelado';
      default:
        return 'Desconhecido';
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'destructive';
      case 'cancelled':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const filteredTransactions = React.useMemo(() => {
    return transactions.filter(transaction => {
      const matchesSearch =
        transaction.pixKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.recipientName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        transaction.senderName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        transaction.description
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        transaction.transactionId
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || transaction.status === statusFilter;
      const matchesType =
        typeFilter === 'all' || transaction.type === typeFilter;

      // Filtro de data simplificado
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const transactionDate = new Date(transaction.timestamp);
        const today = new Date();

        switch (dateFilter) {
          case 'today': {
            matchesDate =
              transactionDate.toDateString() === today.toDateString();
            break;
          }
          case 'week': {
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            matchesDate = transactionDate >= weekAgo;
            break;
          }
          case 'month': {
            const monthAgo = new Date(
              today.getTime() - 30 * 24 * 60 * 60 * 1000
            );
            matchesDate = transactionDate >= monthAgo;
            break;
          }
        }
      }

      return matchesSearch && matchesStatus && matchesType && matchesDate;
    });
  }, [transactions, searchTerm, statusFilter, typeFilter, dateFilter]);

  const totalSent = transactions
    .filter(t => t.type === 'sent' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalReceived = transactions
    .filter(t => t.type === 'received' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const exportTransactions = () => {
    // Simula a exportação de transações
    const csvContent = filteredTransactions
      .map(
        t =>
          `${t.transactionId},${t.type},${t.amount},${t.pixKey},${t.status},${t.timestamp}`
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'historico-pix.csv';
    a.click();
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Histórico PIX</h1>
            <p className="text-muted-foreground">
              Acompanhe todas as suas transações PIX
            </p>
          </div>
          <Button onClick={exportTransactions} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <ArrowUpRight className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Enviado
                  </p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(totalSent)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <ArrowDownLeft className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Recebido
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(totalReceived)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total de Transações
                  </p>
                  <p className="text-2xl font-bold text-blue-600">
                    {transactions.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-5">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                  <Input
                    placeholder="Buscar por chave, nome, descrição..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="sent">Enviados</SelectItem>
                  <SelectItem value="received">Recebidos</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="completed">Concluído</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="failed">Falhou</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todo o período</SelectItem>
                  <SelectItem value="today">Hoje</SelectItem>
                  <SelectItem value="week">Última semana</SelectItem>
                  <SelectItem value="month">Último mês</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Transactions List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Transações ({filteredTransactions.length})</span>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filtros Avançados
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredTransactions.length === 0 ? (
              <div className="py-8 text-center">
                <CreditCard className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-semibold text-muted-foreground">
                  Nenhuma transação encontrada
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tente ajustar os filtros de busca.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTransactions.map(transaction => (
                  <div
                    key={transaction.id}
                    className="transaction-card flex items-center justify-between p-4"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full ${
                            transaction.type === 'sent'
                              ? 'bg-red-100 text-red-600'
                              : 'bg-green-100 text-green-600'
                          }`}
                        >
                          {transaction.type === 'sent' ? (
                            <ArrowUpRight className="h-5 w-5" />
                          ) : (
                            <ArrowDownLeft className="h-5 w-5" />
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-medium">
                            {transaction.type === 'sent'
                              ? (transaction.recipientName ??
                                transaction.pixKey)
                              : (transaction.senderName ?? transaction.pixKey)}
                          </p>
                          <Badge
                            variant={
                              getStatusVariant(transaction.status) as
                                | 'default'
                                | 'secondary'
                                | 'destructive'
                                | 'outline'
                            }
                          >
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(transaction.status)}
                              <span>{getStatusText(transaction.status)}</span>
                            </div>
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {transaction.pixKey}
                        </p>
                        {transaction.description && (
                          <p className="text-sm text-muted-foreground">
                            {transaction.description}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {formatDate(transaction.timestamp)} •{' '}
                          {transaction.transactionId}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold ${
                          transaction.type === 'sent'
                            ? 'transaction-amount-negative'
                            : 'transaction-amount-positive'
                        }`}
                      >
                        {transaction.type === 'sent' ? '-' : '+'}
                        {formatCurrency(transaction.amount)}
                      </p>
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

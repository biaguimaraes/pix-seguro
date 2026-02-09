'use client';

import React from 'react';
import Link from 'next/link';
import {
  Send,
  Download,
  QrCode,
  History,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  Shield,
  Users,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
}

interface RecentTransaction {
  id: string;
  type: 'sent' | 'received';
  amount: number;
  contact: string;
  timestamp: string;
  status: 'completed' | 'pending';
}

const quickActions: QuickAction[] = [
  {
    title: 'Enviar PIX',
    description: 'Transfira dinheiro instantaneamente',
    href: '/pix/send',
    icon: Send,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  {
    title: 'Receber PIX',
    description: 'Gere QR Code para recebimentos',
    href: '/pix/receive',
    icon: Download,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
  },
  {
    title: 'Ler QR Code',
    description: 'Escaneie códigos PIX',
    href: '/pix/qrcode',
    icon: QrCode,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
  },
  {
    title: 'Histórico',
    description: 'Veja suas transações',
    href: '/pix/history',
    icon: History,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
  },
];

const recentTransactions: RecentTransaction[] = [
  {
    id: '1',
    type: 'sent',
    amount: 150.0,
    contact: 'Beatriz Guimarães',
    timestamp: '2024-01-15T14:30:00Z',
    status: 'completed',
  },
  {
    id: '2',
    type: 'received',
    amount: 75.5,
    contact: 'Maria Santos',
    timestamp: '2024-01-15T10:15:00Z',
    status: 'completed',
  },
  {
    id: '3',
    type: 'sent',
    amount: 200.0,
    contact: 'Pedro Costa',
    timestamp: '2024-01-15T09:45:00Z',
    status: 'pending',
  },
];

export default function PixPage() {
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

  const totalSent = recentTransactions
    .filter(t => t.type === 'sent' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalReceived = recentTransactions
    .filter(t => t.type === 'received' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2 text-center">
          <div className="flex items-center justify-center space-x-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600">
              <CreditCard className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">PIX Seguro</h1>
              <p className="text-gray-600">
                Transferências instantâneas e seguras
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {quickActions.map(action => {
            const IconComponent = action.icon;
            return (
              <Link key={action.title} href={action.href}>
                <Card className="group cursor-pointer transition-shadow hover:shadow-lg">
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center space-y-3 text-center">
                      <div
                        className={`h-12 w-12 ${action.bgColor} flex items-center justify-center rounded-lg transition-transform group-hover:scale-110`}
                      >
                        <IconComponent className={`h-6 w-6 ${action.color}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold">{action.title}</h3>
                        <p className="text-sm text-gray-600">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                  <ArrowUpRight className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Enviado Hoje
                  </p>
                  <p className="text-xl font-bold text-red-600">
                    {formatCurrency(totalSent)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                  <ArrowDownLeft className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Recebido Hoje
                  </p>
                  <p className="text-xl font-bold text-green-600">
                    {formatCurrency(totalReceived)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Segurança</p>
                  <p className="text-xl font-bold text-blue-600">100%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Transactions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Transações Recentes</CardTitle>
              <Link href="/pix/history">
                <Button variant="outline" size="sm">
                  Ver Todas
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentTransactions.length === 0 ? (
                <div className="py-8 text-center">
                  <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-semibold text-gray-600">
                    Nenhuma transação recente
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Suas transações PIX aparecerão aqui.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentTransactions.map(transaction => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${
                            transaction.type === 'sent'
                              ? 'bg-red-100 text-red-600'
                              : 'bg-green-100 text-green-600'
                          }`}
                        >
                          {transaction.type === 'sent' ? (
                            <ArrowUpRight className="h-4 w-4" />
                          ) : (
                            <ArrowDownLeft className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {transaction.contact}
                          </p>
                          <div className="flex items-center space-x-2">
                            <p className="text-xs text-gray-500">
                              {formatTime(transaction.timestamp)}
                            </p>
                            <Badge
                              variant={
                                transaction.status === 'completed'
                                  ? 'default'
                                  : 'secondary'
                              }
                              className="text-xs"
                            >
                              {transaction.status === 'completed'
                                ? 'Concluído'
                                : 'Pendente'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <p
                        className={`text-sm font-semibold ${
                          transaction.type === 'sent'
                            ? 'text-red-600'
                            : 'text-green-600'
                        }`}
                      >
                        {transaction.type === 'sent' ? '-' : '+'}
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* PIX Keys */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Suas Chaves PIX</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                      <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">CPF</p>
                      <p className="text-xs text-gray-500">123.456.789-00</p>
                    </div>
                  </div>
                  <Badge variant="outline">Ativa</Badge>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                      <CreditCard className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">E-mail</p>
                      <p className="text-xs text-gray-500">
                        beatriz.guimaraes@email.com
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">Ativa</Badge>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                      <QrCode className="h-4 w-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Telefone</p>
                      <p className="text-xs text-gray-500">(11) 99999-9999</p>
                    </div>
                  </div>
                  <Badge variant="outline">Ativa</Badge>
                </div>
              </div>

              <Button variant="outline" className="mt-4 w-full">
                Gerenciar Chaves PIX
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Security Notice */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <Shield className="mt-0.5 h-5 w-5 text-blue-600" />
              <div>
                <h3 className="font-semibold text-blue-900">
                  PIX Seguro Ativo
                </h3>
                <p className="mt-1 text-sm text-blue-700">
                  Todas as suas transações PIX são monitoradas em tempo real
                  pelo nosso sistema de prevenção a fraudes. Transações
                  suspeitas são automaticamente bloqueadas para sua proteção.
                </p>
                <Link href="/transactions/suspicious">
                  <Button
                    variant="link"
                    className="mt-2 h-auto p-0 text-blue-600"
                  >
                    Ver transações monitoradas →
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

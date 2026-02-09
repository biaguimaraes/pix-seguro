'use client';

import React from 'react';
import Link from 'next/link';
import {
  Shield,
  Users,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Star,
  Award,
  UserCheck,
  UserX,
  Search,
  Filter,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface ReputationStats {
  totalUsers: number;
  highReputation: number;
  mediumReputation: number;
  lowReputation: number;
  blacklisted: number;
  averageScore: number;
}

interface TopUser {
  id: string;
  name: string;
  email: string;
  score: number;
  transactions: number;
  successRate: number;
  badge: 'gold' | 'silver' | 'bronze';
}

const mockStats: ReputationStats = {
  totalUsers: 15420,
  highReputation: 12336,
  mediumReputation: 2584,
  lowReputation: 450,
  blacklisted: 50,
  averageScore: 8.7,
};

const mockTopUsers: TopUser[] = [
  {
    id: '1',
    name: 'Beatriz Guimarães',
    email: 'beatriz.guimaraes@email.com',
    score: 9.8,
    transactions: 1250,
    successRate: 99.2,
    badge: 'gold',
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    score: 9.6,
    transactions: 980,
    successRate: 98.8,
    badge: 'gold',
  },
  {
    id: '3',
    name: 'Pedro Costa',
    email: 'pedro.costa@email.com',
    score: 9.4,
    transactions: 756,
    successRate: 98.1,
    badge: 'silver',
  },
  {
    id: '4',
    name: 'Ana Oliveira',
    email: 'ana.oliveira@email.com',
    score: 9.2,
    transactions: 642,
    successRate: 97.5,
    badge: 'silver',
  },
  {
    id: '5',
    name: 'Carlos Mendes',
    email: 'carlos.mendes@email.com',
    score: 9.0,
    transactions: 534,
    successRate: 96.8,
    badge: 'bronze',
  },
];

export default function ReputationPage() {
  const [searchTerm, setSearchTerm] = React.useState('');

  const getBadgeIcon = (badge: string) => {
    switch (badge) {
      case 'gold':
        return <Award className="h-4 w-4 text-yellow-600" />;
      case 'silver':
        return <Award className="h-4 w-4 text-gray-500" />;
      case 'bronze':
        return <Award className="h-4 w-4 text-orange-600" />;
      default:
        return <Star className="h-4 w-4 text-gray-400" />;
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'gold':
        return 'bg-yellow-100 text-yellow-800';
      case 'silver':
        return 'bg-gray-100 text-gray-800';
      case 'bronze':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 9.0) return 'text-green-600';
    if (score >= 7.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Sistema de Reputação
            </h1>
            <p className="text-muted-foreground">
              Monitore e gerencie a reputação dos usuários da plataforma
            </p>
          </div>
          <div className="flex space-x-2">
            <Link href="/reputation/users">
              <Button variant="outline">
                <Users className="mr-2 h-4 w-4" />
                Gerenciar Usuários
              </Button>
            </Link>
            <Link href="/reputation/high-risk">
              <Button variant="outline">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Alto Risco
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total de Usuários
                  </p>
                  <p className="text-2xl font-bold">
                    {mockStats.totalUsers.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <UserCheck className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Alta Reputação
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {mockStats.highReputation.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(
                      (mockStats.highReputation / mockStats.totalUsers) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Baixa Reputação
                  </p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {mockStats.lowReputation.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(
                      (mockStats.lowReputation / mockStats.totalUsers) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <UserX className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Bloqueados
                  </p>
                  <p className="text-2xl font-bold text-red-600">
                    {mockStats.blacklisted.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(
                      (mockStats.blacklisted / mockStats.totalUsers) *
                      100
                    ).toFixed(2)}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reputation Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Distribuição de Reputação</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">Alta (9.0 - 10.0)</span>
                </div>
                <span className="text-sm text-gray-600">
                  {mockStats.highReputation.toLocaleString()} usuários
                </span>
              </div>
              <Progress
                value={(mockStats.highReputation / mockStats.totalUsers) * 100}
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm font-medium">Média (7.0 - 8.9)</span>
                </div>
                <span className="text-sm text-gray-600">
                  {mockStats.mediumReputation.toLocaleString()} usuários
                </span>
              </div>
              <Progress
                value={
                  (mockStats.mediumReputation / mockStats.totalUsers) * 100
                }
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <span className="text-sm font-medium">Baixa (0.0 - 6.9)</span>
                </div>
                <span className="text-sm text-gray-600">
                  {mockStats.lowReputation.toLocaleString()} usuários
                </span>
              </div>
              <Progress
                value={(mockStats.lowReputation / mockStats.totalUsers) * 100}
                className="h-2"
              />
            </div>

            <div className="mt-6 rounded-lg bg-blue-50 p-4">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-blue-600" />
                <span className="font-semibold text-blue-900">
                  Pontuação Média da Plataforma: {mockStats.averageScore}/10
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top Users */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5" />
                <span>Top Usuários</span>
              </CardTitle>
              <Link href="/reputation/users">
                <Button variant="outline" size="sm">
                  Ver Todos
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTopUsers.map((user, index) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1">
                        <span className="text-sm font-bold text-gray-500">
                          #{index + 1}
                        </span>
                        <Badge
                          className={`${getBadgeColor(user.badge)} flex items-center space-x-1`}
                        >
                          {getBadgeIcon(user.badge)}
                          <span className="capitalize">{user.badge}</span>
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        <p className="text-xs text-gray-500">
                          {user.transactions} transações • {user.successRate}%
                          sucesso
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-lg font-bold ${getScoreColor(user.score)}`}
                      >
                        {user.score}
                      </p>
                      <p className="text-xs text-gray-500">/10</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link href="/reputation/users" className="block">
                  <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 transition-colors hover:bg-gray-100">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium">
                          Gerenciar Usuários
                        </p>
                        <p className="text-xs text-gray-500">
                          Visualizar e editar perfis
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">{mockStats.totalUsers}</Badge>
                  </div>
                </Link>

                <Link href="/reputation/sellers" className="block">
                  <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 transition-colors hover:bg-gray-100">
                    <div className="flex items-center space-x-3">
                      <Shield className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium">
                          Vendedores Verificados
                        </p>
                        <p className="text-xs text-gray-500">
                          Lista de vendedores confiáveis
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">{mockStats.highReputation}</Badge>
                  </div>
                </Link>

                <Link href="/reputation/high-risk" className="block">
                  <div className="flex items-center justify-between rounded-lg bg-red-50 p-3 transition-colors hover:bg-red-100">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <div>
                        <p className="text-sm font-medium text-red-900">
                          Usuários de Alto Risco
                        </p>
                        <p className="text-xs text-red-700">
                          Requer atenção imediata
                        </p>
                      </div>
                    </div>
                    <Badge variant="destructive">
                      {mockStats.lowReputation + mockStats.blacklisted}
                    </Badge>
                  </div>
                </Link>
              </div>

              <div className="mt-6 border-t pt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                  <Input
                    placeholder="Buscar usuário por nome ou email..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button className="mt-2 w-full" variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Busca Avançada
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

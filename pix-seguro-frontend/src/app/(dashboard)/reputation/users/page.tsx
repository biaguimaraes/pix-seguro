'use client';

import React from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  Star,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  MoreHorizontal,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  score: number;
  status: 'active' | 'suspended' | 'blocked';
  transactions: number;
  successRate: number;
  lastActivity: string;
  riskLevel: 'low' | 'medium' | 'high';
  badge?: 'gold' | 'silver' | 'bronze';
}

const mockUsers: User[] = [
  {
    id: '1',
    name: 'Beatriz Guimarães',
    email: 'beatriz.guimaraes@email.com',
    cpf: '123.456.789-00',
    score: 9.8,
    status: 'active',
    transactions: 1250,
    successRate: 99.2,
    lastActivity: '2024-01-15T14:30:00Z',
    riskLevel: 'low',
    badge: 'gold',
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    cpf: '987.654.321-00',
    score: 9.6,
    status: 'active',
    transactions: 980,
    successRate: 98.8,
    lastActivity: '2024-01-15T12:15:00Z',
    riskLevel: 'low',
    badge: 'gold',
  },
  {
    id: '3',
    name: 'Pedro Costa',
    email: 'pedro.costa@email.com',
    cpf: '456.789.123-00',
    score: 7.2,
    status: 'active',
    transactions: 156,
    successRate: 85.4,
    lastActivity: '2024-01-14T18:45:00Z',
    riskLevel: 'medium',
    badge: 'bronze',
  },
  {
    id: '4',
    name: 'Ana Oliveira',
    email: 'ana.oliveira@email.com',
    cpf: '789.123.456-00',
    score: 4.1,
    status: 'suspended',
    transactions: 45,
    successRate: 62.2,
    lastActivity: '2024-01-13T09:20:00Z',
    riskLevel: 'high',
  },
  {
    id: '5',
    name: 'Carlos Mendes',
    email: 'carlos.mendes@email.com',
    cpf: '321.654.987-00',
    score: 2.8,
    status: 'blocked',
    transactions: 23,
    successRate: 34.8,
    lastActivity: '2024-01-10T16:30:00Z',
    riskLevel: 'high',
  },
];

export default function ReputationUsersPage() {
  const [users] = React.useState(mockUsers);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [riskFilter, setRiskFilter] = React.useState<string>('all');
  const [sortBy, setSortBy] = React.useState<string>('score');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Ativo</Badge>;
      case 'suspended':
        return (
          <Badge className="bg-yellow-100 text-yellow-800">Suspenso</Badge>
        );
      case 'blocked':
        return <Badge className="bg-red-100 text-red-800">Bloqueado</Badge>;
      default:
        return <Badge variant="secondary">Desconhecido</Badge>;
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

  const getBadgeIcon = (badge?: string) => {
    if (!badge) return null;

    switch (badge) {
      case 'gold':
        return <Award className="h-4 w-4 text-yellow-600" />;
      case 'silver':
        return <Award className="h-4 w-4 text-gray-500" />;
      case 'bronze':
        return <Award className="h-4 w-4 text-orange-600" />;
      default:
        return null;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 9.0) return 'text-green-600 font-bold';
    if (score >= 7.0) return 'text-yellow-600 font-semibold';
    if (score >= 5.0) return 'text-orange-600 font-semibold';
    return 'text-red-600 font-bold';
  };

  const getSuccessRateColor = (rate: number) => {
    if (rate >= 90) return 'text-green-600';
    if (rate >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredUsers = React.useMemo(() => {
    return users
      .filter(user => {
        const matchesSearch =
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.cpf.includes(searchTerm);

        const matchesStatus =
          statusFilter === 'all' || user.status === statusFilter;
        const matchesRisk =
          riskFilter === 'all' || user.riskLevel === riskFilter;

        return matchesSearch && matchesStatus && matchesRisk;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'score':
            return b.score - a.score;
          case 'name':
            return a.name.localeCompare(b.name);
          case 'transactions':
            return b.transactions - a.transactions;
          case 'lastActivity':
            return (
              new Date(b.lastActivity).getTime() -
              new Date(a.lastActivity).getTime()
            );
          default:
            return 0;
        }
      });
  }, [users, searchTerm, statusFilter, riskFilter, sortBy]);

  const exportUsers = () => {
    const csvContent = filteredUsers
      .map(
        user =>
          `${user.name},${user.email},${user.cpf},${user.score},${user.status},${user.transactions},${user.successRate},${user.riskLevel}`
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'usuarios-reputacao.csv';
    a.click();
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
            <p className="text-muted-foreground">
              Gerencie a reputação e status dos usuários da plataforma
            </p>
          </div>
          <Button onClick={exportUsers} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-5">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                  <Input
                    placeholder="Buscar por nome, email ou CPF..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="suspended">Suspenso</SelectItem>
                  <SelectItem value="blocked">Bloqueado</SelectItem>
                </SelectContent>
              </Select>

              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Risco" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os riscos</SelectItem>
                  <SelectItem value="low">Baixo</SelectItem>
                  <SelectItem value="medium">Médio</SelectItem>
                  <SelectItem value="high">Alto</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">Pontuação</SelectItem>
                  <SelectItem value="name">Nome</SelectItem>
                  <SelectItem value="transactions">Transações</SelectItem>
                  <SelectItem value="lastActivity">Última Atividade</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Usuários ({filteredUsers.length})</span>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filtros Avançados
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredUsers.length === 0 ? (
              <div className="py-8 text-center">
                <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-semibold text-muted-foreground">
                  Nenhum usuário encontrado
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tente ajustar os filtros de busca.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead>Pontuação</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Risco</TableHead>
                      <TableHead>Transações</TableHead>
                      <TableHead>Taxa de Sucesso</TableHead>
                      <TableHead>Última Atividade</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map(user => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div>
                              <div className="flex items-center space-x-2">
                                <p className="font-medium">{user.name}</p>
                                {user.badge && getBadgeIcon(user.badge)}
                              </div>
                              <p className="text-sm text-gray-500">
                                {user.email}
                              </p>
                              <p className="text-xs text-gray-400">
                                {user.cpf}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className={getScoreColor(user.score)}>
                              {user.score.toFixed(1)}
                            </span>
                            <Star className="h-4 w-4 text-yellow-500" />
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(user.status)}</TableCell>
                        <TableCell>{getRiskBadge(user.riskLevel)}</TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {user.transactions}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={getSuccessRateColor(user.successRate)}
                          >
                            {user.successRate.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">
                            {formatDate(user.lastActivity)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="mr-2 h-4 w-4" />
                                Ver Detalhes
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              {user.status === 'active' && (
                                <DropdownMenuItem className="text-yellow-600">
                                  <AlertTriangle className="mr-2 h-4 w-4" />
                                  Suspender
                                </DropdownMenuItem>
                              )}
                              {user.status !== 'blocked' && (
                                <DropdownMenuItem className="text-red-600">
                                  <XCircle className="mr-2 h-4 w-4" />
                                  Bloquear
                                </DropdownMenuItem>
                              )}
                              {user.status !== 'active' && (
                                <DropdownMenuItem className="text-green-600">
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Reativar
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

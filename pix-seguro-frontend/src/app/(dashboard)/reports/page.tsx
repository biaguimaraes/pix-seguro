'use client';

import React from 'react';
import {
  AlertTriangle,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  Search,
  Download,
  Plus,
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

interface Report {
  id: string;
  title: string;
  description: string;
  reporterName: string;
  reporterEmail: string;
  reportedUser: string;
  reportedUserEmail: string;
  category: 'fraud' | 'suspicious' | 'phishing' | 'fake_profile' | 'other';
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
}

interface ReportStats {
  total: number;
  pending: number;
  investigating: number;
  resolved: number;
  dismissed: number;
}

const mockReports: Report[] = [
  {
    id: '1',
    title: 'Tentativa de golpe via PIX',
    description: 'Usuário tentou me enganar com QR Code falso',
    reporterName: 'Beatriz Guimarães',
    reporterEmail: 'beatriz.guimaraes@email.com',
    reportedUser: 'Carlos Fraudador',
    reportedUserEmail: 'carlos.fake@email.com',
    category: 'fraud',
    status: 'investigating',
    priority: 'high',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T14:20:00Z',
    assignedTo: 'Analista Maria',
  },
  {
    id: '2',
    title: 'Perfil falso no sistema',
    description: 'Este usuário está usando documentos falsos',
    reporterName: 'Ana Santos',
    reporterEmail: 'ana.santos@email.com',
    reportedUser: 'Pedro Falso',
    reportedUserEmail: 'pedro.falso@email.com',
    category: 'fake_profile',
    status: 'pending',
    priority: 'medium',
    createdAt: '2024-01-15T09:15:00Z',
    updatedAt: '2024-01-15T09:15:00Z',
  },
  {
    id: '3',
    title: 'Transação suspeita de alto valor',
    description: 'Múltiplas transferências em horários estranhos',
    reporterName: 'Sistema Automático',
    reporterEmail: 'system@pixseguro.com',
    reportedUser: 'Maria Suspeita',
    reportedUserEmail: 'maria.suspeita@email.com',
    category: 'suspicious',
    status: 'resolved',
    priority: 'high',
    createdAt: '2024-01-14T22:45:00Z',
    updatedAt: '2024-01-15T08:30:00Z',
    assignedTo: 'Analista Pedro',
  },
  {
    id: '4',
    title: 'Tentativa de phishing',
    description: 'Usuário enviou link malicioso via mensagem',
    reporterName: 'Roberto Costa',
    reporterEmail: 'roberto.costa@email.com',
    reportedUser: 'Hacker Malicioso',
    reportedUserEmail: 'hacker@malicious.com',
    category: 'phishing',
    status: 'dismissed',
    priority: 'low',
    createdAt: '2024-01-14T16:20:00Z',
    updatedAt: '2024-01-14T18:45:00Z',
    assignedTo: 'Analista Ana',
  },
];

const mockStats: ReportStats = {
  total: 156,
  pending: 23,
  investigating: 45,
  resolved: 78,
  dismissed: 10,
};

export default function ReportsPage() {
  const [reports] = React.useState(mockReports);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [priorityFilter, setPriorityFilter] = React.useState<string>('all');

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
      case 'pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
        );
      case 'investigating':
        return (
          <Badge className="bg-blue-100 text-blue-800">Investigando</Badge>
        );
      case 'resolved':
        return <Badge className="bg-green-100 text-green-800">Resolvido</Badge>;
      case 'dismissed':
        return <Badge className="bg-gray-100 text-gray-800">Descartado</Badge>;
      default:
        return <Badge variant="secondary">Desconhecido</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return <Badge className="bg-red-100 text-red-800">Crítica</Badge>;
      case 'high':
        return <Badge className="bg-orange-100 text-orange-800">Alta</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800">Média</Badge>;
      case 'low':
        return <Badge className="bg-green-100 text-green-800">Baixa</Badge>;
      default:
        return <Badge variant="secondary">-</Badge>;
    }
  };

  const getCategoryText = (category: string) => {
    switch (category) {
      case 'fraud':
        return 'Fraude';
      case 'suspicious':
        return 'Suspeita';
      case 'phishing':
        return 'Phishing';
      case 'fake_profile':
        return 'Perfil Falso';
      case 'other':
        return 'Outros';
      default:
        return 'Desconhecido';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'investigating':
        return <Eye className="h-4 w-4 text-blue-600" />;
      case 'resolved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'dismissed':
        return <XCircle className="h-4 w-4 text-gray-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const filteredReports = React.useMemo(() => {
    return reports.filter(report => {
      const matchesSearch =
        report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.reporterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.reportedUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || report.status === statusFilter;
      const matchesCategory =
        categoryFilter === 'all' || report.category === categoryFilter;
      const matchesPriority =
        priorityFilter === 'all' || report.priority === priorityFilter;

      return (
        matchesSearch && matchesStatus && matchesCategory && matchesPriority
      );
    });
  }, [reports, searchTerm, statusFilter, categoryFilter, priorityFilter]);

  const exportReports = () => {
    const csvContent = filteredReports
      .map(
        report =>
          `${report.id},${report.title},${report.category},${report.status},${report.priority},${report.reporterName},${report.reportedUser},${report.createdAt}`
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'denuncias.csv';
    a.click();
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Sistema de Denúncias
            </h1>
            <p className="text-muted-foreground">
              Gerencie e acompanhe denúncias de usuários da plataforma
            </p>
          </div>
          <div className="flex space-x-2">
            <Button onClick={exportReports} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Denúncia
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold">{mockStats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Pendentes</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {mockStats.pending}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Investigando
                  </p>
                  <p className="text-2xl font-bold text-blue-600">
                    {mockStats.investigating}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Resolvidas
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {mockStats.resolved}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <XCircle className="h-5 w-5 text-gray-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Descartadas
                  </p>
                  <p className="text-2xl font-bold text-gray-600">
                    {mockStats.dismissed}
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
                    placeholder="Buscar denúncias..."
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
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="investigating">Investigando</SelectItem>
                  <SelectItem value="resolved">Resolvido</SelectItem>
                  <SelectItem value="dismissed">Descartado</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as categorias</SelectItem>
                  <SelectItem value="fraud">Fraude</SelectItem>
                  <SelectItem value="suspicious">Suspeita</SelectItem>
                  <SelectItem value="phishing">Phishing</SelectItem>
                  <SelectItem value="fake_profile">Perfil Falso</SelectItem>
                  <SelectItem value="other">Outros</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Prioridade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as prioridades</SelectItem>
                  <SelectItem value="critical">Crítica</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="low">Baixa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Reports List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Denúncias ({filteredReports.length})</span>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filtros Avançados
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredReports.length === 0 ? (
              <div className="py-8 text-center">
                <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-semibold text-muted-foreground">
                  Nenhuma denúncia encontrada
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tente ajustar os filtros de busca.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReports.map(report => (
                  <div
                    key={report.id}
                    className="cursor-pointer rounded-lg border p-4 transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center space-x-3">
                          {getStatusIcon(report.status)}
                          <h3 className="text-lg font-semibold">
                            {report.title}
                          </h3>
                          <Badge variant="outline">
                            {getCategoryText(report.category)}
                          </Badge>
                        </div>

                        <p className="mb-3 line-clamp-2 text-gray-600">
                          {report.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-500">Denunciante:</p>
                            <p className="font-medium">{report.reporterName}</p>
                            <p className="text-gray-400">
                              {report.reporterEmail}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Denunciado:</p>
                            <p className="font-medium">{report.reportedUser}</p>
                            <p className="text-gray-400">
                              {report.reportedUserEmail}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>
                              Criado em: {formatDate(report.createdAt)}
                            </span>
                            {report.assignedTo && (
                              <span>Responsável: {report.assignedTo}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="ml-4 flex flex-col items-end space-y-2">
                        {getStatusBadge(report.status)}
                        {getPriorityBadge(report.priority)}
                        <Button size="sm" variant="outline">
                          <Eye className="mr-2 h-3 w-3" />
                          Ver Detalhes
                        </Button>
                      </div>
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

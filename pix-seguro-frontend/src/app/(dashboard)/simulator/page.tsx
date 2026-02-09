'use client';

import React from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  RotateCcw,
  Settings,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  BookOpen,
  Award,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface Scenario {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'fraud_detection' | 'phishing' | 'social_engineering' | 'technical';
  duration: number; // em minutos
  participants: number;
  completionRate: number;
  averageScore: number;
  isActive: boolean;
}

interface SimulationStats {
  totalSessions: number;
  activeUsers: number;
  completedScenarios: number;
  averageScore: number;
  fraudsDetected: number;
  fraudsMissed: number;
}

const mockScenarios: Scenario[] = [
  {
    id: '1',
    title: 'Detecção de PIX Fraudulento',
    description: 'Aprenda a identificar tentativas de fraude em transações PIX através de padrões suspeitos.',
    difficulty: 'beginner',
    category: 'fraud_detection',
    duration: 15,
    participants: 245,
    completionRate: 87.3,
    averageScore: 8.4,
    isActive: true,
  },
  {
    id: '2',
    title: 'Phishing via QR Code',
    description: 'Simule ataques de phishing usando QR Codes maliciosos e aprenda a se proteger.',
    difficulty: 'intermediate',
    category: 'phishing',
    duration: 20,
    participants: 156,
    completionRate: 72.1,
    averageScore: 7.8,
    isActive: true,
  },
  {
    id: '3',
    title: 'Engenharia Social Avançada',
    description: 'Cenários complexos de manipulação psicológica para obtenção de dados bancários.',
    difficulty: 'advanced',
    category: 'social_engineering',
    duration: 30,
    participants: 89,
    completionRate: 64.2,
    averageScore: 7.1,
    isActive: false,
  },
  {
    id: '4',
    title: 'Análise de Logs Suspeitos',
    description: 'Identifique padrões anômalos em logs de transações e atividades do sistema.',
    difficulty: 'advanced',
    category: 'technical',
    duration: 25,
    participants: 67,
    completionRate: 58.9,
    averageScore: 6.8,
    isActive: true,
  },
];

const mockStats: SimulationStats = {
  totalSessions: 1247,
  activeUsers: 45,
  completedScenarios: 892,
  averageScore: 7.6,
  fraudsDetected: 1156,
  fraudsMissed: 234,
};

export default function SimulatorPage() {
  const [isSimulating, setIsSimulating] = React.useState(false);
  const [currentScenario, setCurrentScenario] = React.useState<Scenario | null>(null);
  const [progress, setProgress] = React.useState(0);

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return <Badge className="bg-green-100 text-green-800">Iniciante</Badge>;
      case 'intermediate':
        return <Badge className="bg-yellow-100 text-yellow-800">Intermediário</Badge>;
      case 'advanced':
        return <Badge className="bg-red-100 text-red-800">Avançado</Badge>;
      default:
        return <Badge variant="secondary">-</Badge>;
    }
  };

  const getCategoryText = (category: string) => {
    switch (category) {
      case 'fraud_detection':
        return 'Detecção de Fraude';
      case 'phishing':
        return 'Phishing';
      case 'social_engineering':
        return 'Engenharia Social';
      case 'technical':
        return 'Técnico';
      default:
        return 'Outros';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'fraud_detection':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'phishing':
        return <Target className="h-4 w-4 text-orange-600" />;
      case 'social_engineering':
        return <Users className="h-4 w-4 text-purple-600" />;
      case 'technical':
        return <Settings className="h-4 w-4 text-blue-600" />;
      default:
        return <BookOpen className="h-4 w-4 text-gray-600" />;
    }
  };

  const startScenario = (scenario: Scenario) => {
    setCurrentScenario(scenario);
    setIsSimulating(true);
    setProgress(0);
    
    // Simula o progresso da simulação
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSimulating(false);
          return 100;
        }
        return prev + 2;
      });
    }, 200);
  };

  const stopSimulation = () => {
    setIsSimulating(false);
    setCurrentScenario(null);
    setProgress(0);
  };

  const resetSimulation = () => {
    setProgress(0);
  };

  const detectionRate = (mockStats.fraudsDetected / (mockStats.fraudsDetected + mockStats.fraudsMissed)) * 100;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Simulador Educativo</h1>
            <p className="text-muted-foreground">
              Treine suas habilidades de detecção de fraudes em um ambiente seguro
            </p>
          </div>
          <div className="flex space-x-2">
            <Link href="/simulator/scenarios">
              <Button variant="outline">
                <BookOpen className="mr-2 h-4 w-4" />
                Gerenciar Cenários
              </Button>
            </Link>
            <Link href="/simulator/reports">
              <Button variant="outline">
                <TrendingUp className="mr-2 h-4 w-4" />
                Relatórios
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Play className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Sessões Totais</p>
                  <p className="text-2xl font-bold">{mockStats.totalSessions.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Usuários Ativos</p>
                  <p className="text-2xl font-bold text-green-600">{mockStats.activeUsers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Cenários Completos</p>
                  <p className="text-2xl font-bold text-purple-600">{mockStats.completedScenarios}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Pontuação Média</p>
                  <p className="text-2xl font-bold text-yellow-600">{mockStats.averageScore}/10</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Current Simulation */}
        {isSimulating && currentScenario && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Play className="h-5 w-5 text-blue-600" />
                  <span>Simulação em Andamento</span>
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" onClick={resetSimulation}>
                    <RotateCcw className="mr-2 h-3 w-3" />
                    Reiniciar
                  </Button>
                  <Button size="sm" variant="outline" onClick={stopSimulation}>
                    <Pause className="mr-2 h-3 w-3" />
                    Parar
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-blue-900">{currentScenario.title}</h3>
                  <p className="text-sm text-blue-700">{currentScenario.description}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progresso</span>
                    <span>{progress.toFixed(0)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-blue-700">
                  <span>Duração: {currentScenario.duration} min</span>
                  <span>•</span>
                  <span>Dificuldade: {currentScenario.difficulty}</span>
                  <span>•</span>
                  <span>Categoria: {getCategoryText(currentScenario.category)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Available Scenarios */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5" />
                  <span>Cenários Disponíveis</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockScenarios.map((scenario) => (
                    <div
                      key={scenario.id}
                      className={`border rounded-lg p-4 ${scenario.isActive ? 'bg-white' : 'bg-gray-50'}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            {getCategoryIcon(scenario.category)}
                            <h3 className="font-semibold">{scenario.title}</h3>
                            {getDifficultyBadge(scenario.difficulty)}
                            {!scenario.isActive && (
                              <Badge variant="secondary">Inativo</Badge>
                            )}
                          </div>
                          
                          <p className="text-gray-600 text-sm mb-3">{scenario.description}</p>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Participantes:</p>
                              <p className="font-medium">{scenario.participants}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Taxa de Conclusão:</p>
                              <p className="font-medium">{scenario.completionRate}%</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Duração:</p>
                              <p className="font-medium">{scenario.duration} min</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Pontuação Média:</p>
                              <p className="font-medium">{scenario.averageScore}/10</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="ml-4">
                          <Button
                            onClick={() => startScenario(scenario)}
                            disabled={!scenario.isActive || isSimulating}
                            className="w-full"
                          >
                            <Play className="mr-2 h-4 w-4" />
                            Iniciar
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Taxa de Detecção</span>
                      <span>{detectionRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={detectionRate} className="h-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-green-600 font-bold text-lg">{mockStats.fraudsDetected}</p>
                      <p className="text-green-700">Fraudes Detectadas</p>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <p className="text-red-600 font-bold text-lg">{mockStats.fraudsMissed}</p>
                      <p className="text-red-700">Fraudes Perdidas</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-2">Próximos Objetivos</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <Target className="h-4 w-4 text-blue-600" />
                        <span>Completar 5 cenários avançados</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Award className="h-4 w-4 text-yellow-600" />
                        <span>Alcançar pontuação 9.0</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>95% de taxa de detecção</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Dicas de Segurança</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="font-medium text-blue-900">💡 Dica do Dia</p>
                    <p className="text-blue-700 mt-1">
                      Sempre verifique a URL antes de inserir dados pessoais em sites bancários.
                    </p>
                  </div>
                  
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <p className="font-medium text-yellow-900">⚠️ Alerta</p>
                    <p className="text-yellow-700 mt-1">
                      Golpistas estão usando QR Codes falsos. Sempre confirme o destinatário.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

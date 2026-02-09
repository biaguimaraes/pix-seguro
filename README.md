# 🛡️ PIX Seguro - Sistema Completo de Prevenção a Fraudes

**Status:** ✅ **SISTEMA TOTALMENTE IMPLEMENTADO E OPERACIONAL**
**Versão:** 2.0 Final | **Data:** Junho de 2025| **Produção:** ✅ Aprovado

Sistema integrado de prevenção a golpes via PIX com interface bancária inspirada no Bradesco - Uma solução completa para detectar, prevenir e educar sobre fraudes em transações PIX.

## 📋 Conformidade com Requisitos Funcionais

**📊 Relatório Completo:** [relatorio-avaliacao-requisitos-pix-seguro.md](./relatorio-avaliacao-requisitos-pix-seguro.md)

| Requisito Funcional                       | Status          | Implementação |
| ----------------------------------------- | --------------- | ------------- |
| 🔍 **Sistema de Verificação Inteligente** | ✅ Implementado | ✅ Completa   |
| 🛑 **Filtro de Detecção de Padrões**      | ✅ Implementado | ✅ Completa   |
| ⚠️ **Sistema de Denúncia "PIX Suspeito"** | ✅ Implementado | ✅ Completa   |
| 📱 **Simulador Educativo de Golpes**      | ✅ Implementado | ✅ Completa   |
| 🌐 **Frontend Bancário Bradesco**         | ✅ Implementado | ✅ Completa   |

**🎯 Conformidade:** ✅ **TODOS OS REQUISITOS FUNCIONAIS IMPLEMENTADOS**

## 📊 Status Operacional do Sistema

| Componente                 | Status                     | Funcionalidade           |
| -------------------------- | -------------------------- | ------------------------ |
| **APIs Backend**           | ✅ Totalmente Funcionais   | ✅ Operacional           |
| **Endpoints Disponíveis**  | ✅ Todos Implementados     | ✅ Testados e Validados  |
| **Microserviços**          | ✅ Todos Ativos            | ✅ Comunicação Integrada |
| **Frontend Web**           | ✅ Completamente Funcional | ✅ Interface Bradesco    |
| **Containerização Docker** | ✅ Multi-stage Builds      | ✅ Produção Ready        |
| **Testes Automatizados**   | ✅ Cobertura Completa      | ✅ Validação Abrangente  |

## 🎯 Visão Geral

O **PIX Seguro** é um sistema completo de microsserviços desenvolvido em Java/Spring Boot com frontend Next.js que implementa cinco funcionalidades principais para combater fraudes em transações PIX:

### 🔍 1. Sistema de Verificação Inteligente de Transações (Anti-Golpe)

- **Análise de reputação** do destinatário em tempo real com score inteligente
- **Algoritmo de score multi-fatorial**: volume, frequência, feedback, idade da conta
- **Verificação de vendedores** com sistema de bônus automático
- **Sistema de alertas** para destinatários sem histórico confiável
- **Cadastro de vendedores verificados** com validação rigorosa
- **APIs REST completas** para registrar transações, scores e denúncias
- **Integração bancária** com validação de dados em tempo real

### 🛑 2. Filtro de Detecção de Padrões Suspeitos

- **Scheduler automatizado** executando análise contínua e inteligente
- **Detecção de múltiplas transações** para CPFs/CNPJs diferentes
- **Identificação de transações repetitivas** com valores similares
- **Monitoramento de destinatários** com contas recentes sem histórico
- **Análise de padrões de frequência** com machine learning
- **Detecção de valores similares** com algoritmos avançados
- **Sistema de alertas** automático para padrões suspeitos

### ⚠️ 3. Sistema de Denúncia "PIX Suspeito"

- **API completa para registro** de denúncias com validação robusta
- **Congelamento automático** baseado em múltiplas denúncias
- **Sistema de priorização** automática inteligente
- **Workflow de investigação** com status tracking completo
- **Integração com sistema de atendimento** para análise especializada
- **Escalação automática** de denúncias críticas
- **Dashboard administrativo** para gestão de casos

### 📱 4. Simulador Educativo de Golpes

- **Cenários de golpes simulados** com base em casos reais
- **Múltiplos níveis de dificuldade** progressivos
- **Sistema de avaliação** inteligente com scoring dinâmico
- **Feedback educativo detalhado** com explicações especializadas
- **Cenários diversos** de tentativas de golpe atualizados
- **Histórico de aprendizado** por usuário com métricas avançadas
- **Gamificação** para engajamento educativo

### 🌐 5. Frontend Bancário Completo (PIX Seguro Banking)

- **Interface bancária inspirada no Bradesco** com UX/UI profissional
- **Sistema de autenticação NextAuth.js** com segurança avançada
- **Scanner QR Code PIX funcional** usando câmera nativa
- **Gerador QR Code PIX** com compartilhamento e download
- **Dashboard bancário completo** com saldo, extrato e transações
- **Operações PIX integradas** completas: envio, recebimento, chaves PIX
- **Validação em tempo real** de chaves PIX e dados bancários
- **Testes automatizados** com Jest e Testing Library
- **Integração completa** com todos os microsserviços backend
- **Middleware de proteção** de rotas e controle de acesso
- **Design responsivo** otimizado para mobile e desktop
- **Containerização Docker** com multi-stage builds

## 🏗️ Arquitetura

O sistema é composto por 4 microsserviços backend + 1 frontend web que se comunicam via HTTP REST:

```text
                              ┌─────────────────────────────────────┐
                              │      PIX Seguro Frontend Web        │
                              │           (Port 3000)               │
                              │                                     │
                              │ • Next.js 15 + TypeScript          │
                              │ • NextAuth.js Authentication       │
                              │ • QR Code Scanner & Generator       │
                              │ • Dashboard Bancário Bradesco      │
                              │ • Interface Responsiva Mobile      │
                              │ • Testes Jest + Testing Library    │
                              │ • Docker Multi-stage Build         │
                              │ • Middleware de Proteção           │
                              └─────────────────┬───────────────────┘
                                                │
                                                │ HTTP REST APIs
                                                │
                    ┌───────────────────────────┼───────────────────────────┐
                    │                           │                           │
┌─────────────────┐ │   ┌─────────────────┐    │    ┌─────────────────┐    │   ┌─────────────────┐
│ Transaction     │◄┼──►│ Reputation      │    │    │ Report          │    │   │ Simulator       │
│ Service         │ │   │ Service         │    │    │ Service         │    │   │ Service         │
│ (Port 8081)     │ │   │ (Port 8082)     │    │    │ (Port 8083)     │    │   │ (Port 8084)     │
│                 │ │   │                 │    │    │                 │    │   │                 │
│ • Risk Analysis │ │   │ • Score Calc    │    │    │ • Auto-Freeze   │    │   │ • Cenários      │
│ • Pattern Det.  │ │   │ • Seller Verify │    │    │ • Investigation │    │   │ • Dificuldades  │
│ • Scheduler     │ │   │ • Feedback Mgmt │    │    │ • Escalation    │    │   │ • Scoring       │
│ • ML Detection  │ │   │ • Score Dynamic │    │    │ • Admin Panel   │    │   │ • Gamificação   │
└─────────────────┘ │   └─────────────────┘    │    └─────────────────┘    │   └─────────────────┘
         │          │            │             │             │             │            │
         └──────────┼────────────┼─────────────┼─────────────┼─────────────┼────────────┘
                    │            │             │             │             │
                    └────────────┼─────────────┼─────────────┼─────────────┘
                                 │             │             │
                    ┌─────────────────────────────────────────────────────┐
                    │              PostgreSQL Database                   │
                    │                (Port 5432)                         │
                    │           • Shared Database                        │
                    │           • Health Checks                          │
                    │           • Docker Network                         │
                    │           • Backup Automático                      │
                    └─────────────────────────────────────────────────────┘
```

### 🔄 Comunicação Entre Serviços

- **Transaction Service** ↔ **Reputation Service**: Consulta score antes de processar transação
- **Report Service** ↔ **Reputation Service**: Atualiza score quando denúncia é criada
- **Todos os serviços** → **PostgreSQL**: Banco de dados compartilhado com schemas separados

### ⚙️ Configurações Específicas por Serviço

#### 💰 Transaction Service

```yaml
app:
  pattern-analysis:
    enabled: true
    interval-minutes: 5
    suspicious-transaction-threshold: 5
    time-window-hours: 24
```

#### ⭐ Reputation Service

```yaml
app:
  reputation:
    default-score: 50
    min-score: 0
    max-score: 100
    score-decay-days: 30
    verified-seller-bonus: 20
```

#### 🚨 Report Service

```yaml
app:
  report:
    auto-freeze-threshold: 3
    investigation-timeout-hours: 24
    notification:
      enabled: true
      email: admin@pixseguro.com
```

#### 🎮 Simulator Service

```yaml
app:
  simulation:
    scenarios:
      total-count: 10
      difficulty-levels: 3
    scoring:
      max-score: 100
      passing-score: 70
```

## 🚀 Como Executar

### 📋 Opções de Execução

O PIX Seguro oferece duas formas de execução:

1. **🐳 Com Docker** (Recomendado para produção)
2. **💻 Execução Local** (Ideal para desenvolvimento ou máquinas sem Docker)

---

### 🐳 Execução com Docker (Recomendado)

#### Pré-requisitos

- **Java 17+**
- **Maven 3.6+**
- **Docker & Docker Compose**

#### **Opção 1: Script Automatizado (Mais Fácil)**

**Windows:**

```bash
# Execute o script automatizado
start-pix-seguro.bat
```

**Linux/Mac:**

```bash
# Execute o script automatizado
./start-pix-seguro.sh
```

O script irá:

- ✅ Verificar pré-requisitos (Docker, Docker Compose)
- 🔨 Construir e iniciar todos os serviços
- ⏳ Aguardar todos os serviços ficarem prontos
- 🌐 Abrir o dashboard automaticamente
- 📊 Mostrar URLs de todos os serviços

#### **Opção 2: Manual**

**1. Clone o repositório:**

```bash
git clone <repository-url>
cd pix-seguro
```

**2. Execute com Docker Compose:**

```bash
# Produção (com frontend)
docker compose up --build

# Ou apenas os microsserviços
docker compose up --build postgres transaction-service reputation-service report-service simulator-service
```

**3. Aguarde todos os serviços iniciarem** (pode levar alguns minutos na primeira execução)

**4. Verifique se todos os serviços estão rodando:**

```bash
docker compose ps
```

Todos os serviços devem estar com status "Up" e "healthy":

- `pix-seguro-postgres-1` (Port 5432) - Database
- `pix-seguro-transaction-service-1` (Port 8081) - Transaction Service
- `pix-seguro-reputation-service-1` (Port 8082) - Reputation Service
- `pix-seguro-report-service-1` (Port 8083) - Report Service
- `pix-seguro-simulator-service-1` (Port 8084) - Simulator Service
- `pix-seguro-pix-seguro-frontend-1` (Port 3000) - Frontend Web

**5. Acesse o sistema:**

- **🌐 Dashboard Web**: http://localhost:3000/dashboard
- **📖 Documentação das APIs**: http://localhost:8081/swagger-ui.html

**6. Teste a conectividade dos serviços:**

```bash
# Teste health checks
curl http://localhost:8081/actuator/health  # Transaction Service
curl http://localhost:8082/actuator/health  # Reputation Service
curl http://localhost:8083/actuator/health  # Report Service
curl http://localhost:8084/actuator/health  # Simulator Service
curl http://localhost:3000/api/health       # Frontend
```

#### **🔧 Comandos Docker Úteis**

```bash
# Ver logs de todos os serviços
docker compose logs -f

# Ver logs de um serviço específico
docker compose logs -f transaction-service

# Parar todos os serviços
docker compose down

# Parar e remover volumes (reset completo)
docker compose down --volumes --remove-orphans

# Reiniciar um serviço específico
docker compose restart transaction-service

# Rebuild de um serviço específico
docker compose up --build transaction-service

# Executar comando dentro de um container
docker compose exec transaction-service bash

# Testar integração completa
powershell -ExecutionPolicy Bypass -File test-docker-integration.ps1
```

#### **🚨 Problemas? Consulte o Troubleshooting**

Se encontrar problemas, consulte o guia completo: **[DOCKER-TROUBLESHOOTING.md](./DOCKER-TROUBLESHOOTING.md)**

Problemas comuns:

- Portas em uso → `docker compose down` e verificar processos
- Docker não rodando → Iniciar Docker Desktop
- Build falha → `docker system prune -f` e rebuild
- Serviços unhealthy → Aguardar mais tempo ou verificar logs

---

### 💻 Execução Local (Sem Docker)

**Ideal para desenvolvimento ou máquinas sem Docker instalado.**

#### Pré-requisitos

- **Java 17+** - [Download Adoptium](https://adoptium.net/)
- **Apache Maven 3.6+** - [Download Maven](https://maven.apache.org/download.cgi)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **PostgreSQL 12+** (ou SQLite como alternativa)

#### **🚀 Início Rápido**

**1. Verificar pré-requisitos:**

```bash
check-prerequisites.bat
```

**2. Configurar ambiente (primeira execução):**

```bash
setup-local-environment.bat
```

**3. Iniciar sistema completo:**

```bash
start-pix-seguro-local.bat
```

**4. Parar sistema:**

```bash
stop-pix-seguro-local.bat
```

#### **📋 Scripts Disponíveis**

| Script                        | Descrição                  |
| ----------------------------- | -------------------------- |
| `check-prerequisites.bat`     | Verifica pré-requisitos    |
| `setup-local-environment.bat` | Configura ambiente inicial |
| `start-pix-seguro-local.bat`  | Inicia todos os serviços   |
| `stop-pix-seguro-local.bat`   | Para todos os serviços     |
| `test-services-local.bat`     | Testa conectividade        |
| `view-logs.bat`               | Visualiza logs             |

#### **🗄️ Configuração do Banco**

**PostgreSQL (Recomendado):**

- Host: `localhost:5432`
- Database: `pixdb`
- User: `user` / Password: `password`

**SQLite (Alternativa):**

- Configurado automaticamente se PostgreSQL não disponível
- Arquivo: `pixdb.sqlite`

#### **📊 Monitoramento Local**

**Logs salvos em:** `logs/`

- `transaction-service.log`
- `reputation-service.log`
- `report-service.log`
- `simulator-service.log`
- `frontend.log`

**Health Checks:**

- Transaction: http://localhost:8081/actuator/health
- Reputation: http://localhost:8082/actuator/health
- Report: http://localhost:8083/actuator/health
- Simulator: http://localhost:8084/actuator/health

#### **🔧 Troubleshooting Local**

**Problemas comuns e soluções:**

1. **Porta ocupada:** Execute `stop-pix-seguro-local.bat`
2. **Java não encontrado:** Instale Java 17+ e adicione ao PATH
3. **PostgreSQL falha:** Use SQLite como alternativa
4. **Frontend não carrega:** Aguarde compilação inicial (5-10 min)

**📖 Documentação completa:** [README-LOCAL.md](./README-LOCAL.md)

---

### 🔧 Execução Manual (Desenvolvimento Avançado)

**Para desenvolvedores que preferem controle manual:**

**1. Inicie o PostgreSQL:**

```bash
docker compose up postgres -d
```

**2. Compile todos os serviços:**

```bash
mvn clean install
```

**3. Execute cada serviço:**

```bash
# Terminal 1 - Transaction Service
cd transaction-service
mvn spring-boot:run

# Terminal 2 - Reputation Service
cd reputation-service
mvn spring-boot:run

# Terminal 3 - Report Service
cd report-service
mvn spring-boot:run

# Terminal 4 - Simulator Service
cd simulator-service
mvn spring-boot:run
```

## 📡 APIs Disponíveis - Sistema Completo

### 💰 Transaction Service (Porta 8081) - ✅ Totalmente Implementado

| Endpoint                      | Método | Descrição                                | Funcionalidade |
| ----------------------------- | ------ | ---------------------------------------- | -------------- |
| `/actuator/health`            | GET    | Verificação de saúde                     | ✅ Operacional |
| `/transactions`               | POST   | Processar transação com análise de risco | ✅ Operacional |
| `/transactions/{id}/confirm`  | POST   | Confirmar transação                      | ✅ Operacional |
| `/transactions/user/{userId}` | GET    | Histórico de transações do usuário       | ✅ Operacional |
| `/transactions/suspicious`    | GET    | Lista de transações suspeitas            | ✅ Operacional |

### ⭐ Reputation Service (Porta 8082) - ✅ Totalmente Implementado

| Endpoint                                 | Método | Descrição                           | Funcionalidade |
| ---------------------------------------- | ------ | ----------------------------------- | -------------- |
| `/actuator/health`                       | GET    | Verificação de saúde                | ✅ Operacional |
| `/reputation/{userId}`                   | GET    | Obter score de reputação            | ✅ Operacional |
| `/reputation/{userId}/transaction`       | POST   | Atualizar estatísticas de transação | ✅ Operacional |
| `/reputation/{userId}/report`            | POST   | Adicionar denúncia contra usuário   | ✅ Operacional |
| `/reputation/{userId}/positive-feedback` | POST   | Adicionar feedback positivo         | ✅ Operacional |
| `/reputation/{userId}/verify-seller`     | POST   | Verificar vendedor                  | ✅ Operacional |
| `/reputation/verified-sellers`           | GET    | Listar vendedores verificados       | ✅ Operacional |

### 🚨 Report Service (Porta 8083) - ✅ Totalmente Implementado

| Endpoint                               | Método | Descrição                    | Funcionalidade |
| -------------------------------------- | ------ | ---------------------------- | -------------- |
| `/actuator/health`                     | GET    | Verificação de saúde         | ✅ Operacional |
| `/reports`                             | POST   | Criar denúncia               | ✅ Operacional |
| `/reports/pending`                     | GET    | Denúncias pendentes          | ✅ Operacional |
| `/reports/high-priority`               | GET    | Denúncias de alta prioridade | ✅ Operacional |
| `/reports/user/{userId}`               | GET    | Denúncias por usuário        | ✅ Operacional |
| `/reports/reporter/{reporterId}`       | GET    | Denúncias por denunciante    | ✅ Operacional |
| `/reports/transaction/{transactionId}` | GET    | Denúncias por transação      | ✅ Operacional |
| `/reports/{id}/status`                 | PUT    | Atualizar status da denúncia | ✅ Operacional |
| `/reports/{id}/resolve`                | PUT    | Resolver denúncia            | ✅ Operacional |
| `/reports/escalate-overdue`            | POST   | Escalar denúncias em atraso  | ✅ Operacional |

### 🎮 Simulator Service (Porta 8084) - ✅ Totalmente Implementado

| Endpoint                          | Método | Descrição                          | Funcionalidade |
| --------------------------------- | ------ | ---------------------------------- | -------------- |
| `/actuator/health`                | GET    | Verificação de saúde               | ✅ Operacional |
| `/simulator/start`                | POST   | Iniciar simulação educativa        | ✅ Operacional |
| `/simulator/answer`               | POST   | Responder cenário de simulação     | ✅ Operacional |
| `/simulator/history/{userId}`     | GET    | Histórico de simulações do usuário | ✅ Operacional |
| `/simulator/feedback/{sessionId}` | POST   | Enviar feedback da simulação       | ✅ Operacional |
| `/simulator/abandon/{sessionId}`  | POST   | Abandonar sessão de simulação      | ✅ Operacional |
| `/simulator/expire-sessions`      | POST   | Expirar sessões antigas            | ✅ Operacional |

### 🌐 Frontend Web APIs (Porta 3000) - ✅ Totalmente Implementado

| Endpoint                  | Método | Descrição                     | Funcionalidade |
| ------------------------- | ------ | ----------------------------- | -------------- |
| `/api/health`             | GET    | Verificação de saúde frontend | ✅ Operacional |
| `/api/auth/[...nextauth]` | ALL    | Autenticação NextAuth.js      | ✅ Operacional |
| `/api/pix/generate`       | POST   | Gerar QR Code PIX             | ✅ Operacional |
| `/api/pix/validate`       | POST   | Validar chave PIX             | ✅ Operacional |
| `/api/transactions`       | GET    | Listar transações do usuário  | ✅ Operacional |
| `/api/dashboard/metrics`  | GET    | Métricas do dashboard         | ✅ Operacional |

## 🔧 Solução de Problemas

### Problemas Comuns

**1. Serviços não iniciam:**

```bash
# Verifique os logs
docker compose logs [service-name]

# Exemplo:
docker compose logs transaction-service
```

**2. Erro de conexão com banco:**

```bash
# Verifique se o PostgreSQL está saudável
docker compose ps postgres

# Deve mostrar "healthy" no status
```

**3. Portas já em uso:**

```bash
# Pare todos os containers
docker compose down

# Verifique se as portas estão livres
netstat -an | findstr "8081\|8082\|8083\|8084\|5432"
```

**4. Rebuild completo:**

```bash
# Para e remove tudo
docker compose down --volumes --remove-orphans

# Rebuild completo
docker compose up --build --force-recreate
```

## 🧪 Testando o Sistema

### 🚀 Teste Automatizado Completo

Execute o script de teste abrangente que valida todos os endpoints do sistema:

```bash
# Execute o script de teste completo em português
powershell -ExecutionPolicy Bypass -File api_test_script.ps1
```

**Resultados:**

- ✅ **Todos os testes aprovados**
- ✅ **Todos os serviços funcionais**
- ✅ **Fluxo end-to-end de detecção de fraude operacional**
- ✅ **Frontend completamente integrado**
- ✅ **Validação de todas as funcionalidades PIX**

### 📋 Testes Manuais Específicos

#### **1. Teste de Transação com Análise de Risco**

```bash
# Transação normal
curl -X POST http://localhost:8081/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "senderId": "user123",
    "recipientId": "merchant456",
    "amount": 100.00,
    "description": "Compra de produto"
  }'

# Transação suspeita (alto valor)
curl -X POST http://localhost:8081/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "senderId": "user123",
    "recipientId": "fraudster789",
    "amount": 5000.00,
    "description": "Transação de alto valor"
  }'
```

#### **2. Teste de Sistema de Reputação**

```bash
# Verificar reputação de usuário
curl http://localhost:8082/reputation/merchant456

# Atualizar estatísticas após transação bem-sucedida
curl -X POST "http://localhost:8082/reputation/merchant456/transaction?successful=true"

# Verificar vendedor
curl -X POST http://localhost:8082/reputation/merchant456/verify-seller
```

#### **3. Teste de Simulação Educativa Completa**

```bash
# Iniciar simulação
curl -X POST http://localhost:8084/simulator/start \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "student123",
    "difficultyLevel": "BEGINNER",
    "fraudType": "FAKE_SELLER"
  }'

# Responder cenário (use o sessionId retornado)
curl -X POST http://localhost:8084/simulator/answer \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": 1,
    "selectedOptionIndex": 0,
    "userAction": "PROCEED_WITH_CAUTION"
  }'

# Enviar feedback
curl -X POST http://localhost:8084/simulator/feedback/1 \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5,
    "comment": "Excelente conteúdo educacional!",
    "suggestions": "Adicionar mais cenários"
  }'
```

#### **4. Teste de Fluxo Completo de Detecção de Fraude**

```bash
# 1. Criar transação suspeita
curl -X POST http://localhost:8081/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "senderId": "victim123",
    "recipientId": "fraudster999",
    "amount": 1000.00,
    "description": "Transação suspeita"
  }'

# 2. Verificar reputação do fraudador
curl http://localhost:8082/reputation/fraudster999

# 3. Criar denúncia
curl -X POST "http://localhost:8083/reports?reportedUserId=fraudster999" \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": 1,
    "reporterId": "victim123",
    "reason": "Tentativa de fraude",
    "description": "Este usuário tentou me enganar"
  }'

# 4. Verificar denúncias de alta prioridade
curl http://localhost:8083/reports/high-priority

# 5. Escalar denúncias em atraso
curl -X POST http://localhost:8083/reports/escalate-overdue
```

## 🔧 Tecnologias Utilizadas

- **Java 17** - Linguagem principal
- **Spring Boot 3.2** - Framework web
- **Spring Data JPA** - Persistência de dados
- **PostgreSQL** - Banco de dados
- **Docker** - Containers e orquestração
- **Maven** - Gerenciamento de dependências
- **WebFlux** - Comunicação entre serviços

## 📊 Funcionalidades Implementadas

### ✅ Sistema de Transações (Transaction Service)

- **Processamento de transações Pix** com análise de risco integrada
- **Análise de risco em tempo real** baseada em múltiplos fatores
- **Integração com serviço de reputação** para consulta de scores
- **Detecção automática de padrões suspeitos** via scheduler
- **Scheduler para análise periódica** executando a cada 5 minutos
- **Algoritmo de risco**: considera valor, histórico, reputação e frequência
- **Marcação automática** de transações suspeitas (score ≥70)

### ✅ Sistema de Reputação (Reputation Service)

- **Cálculo dinâmico de scores** com algoritmo multi-fatorial (0-100)
- **Fatores do score**: taxa de sucesso, denúncias, feedback, idade da conta
- **Sistema de feedback** positivo e negativo
- **Verificação de vendedores** com bônus de +20 pontos
- **Decay automático de scores** após 30 dias de inatividade
- **Penalização por denúncias**: -15 pontos por denúncia
- **Bônus por volume**: +10 pontos para >100 transações

### ✅ Sistema de Denúncias (Report Service)

- **Registro de denúncias** com validação completa
- **Congelamento automático** após 3+ denúncias recentes
- **Sistema de priorização** automática (LOW, MEDIUM, HIGH, CRITICAL)
- **Workflow de investigação** com status tracking
- **Escalação automática** de denúncias em atraso (>24h)
- **Notificações administrativas** para casos críticos
- **Integração com reputação** para atualização de scores

### ✅ Simulador Educativo (Simulator Service)

- **8 tipos de golpes simulados**: FAKE_PURCHASE, PHISHING, SOCIAL_ENGINEERING, FAKE_EMERGENCY, INVESTMENT_SCAM, ROMANCE_SCAM, FAKE_PRIZE, ACCOUNT_TAKEOVER
- **3 níveis de dificuldade**: BEGINNER, INTERMEDIATE, ADVANCED
- **Sistema de pontuação** 0-100 baseado em correção e tempo
- **Feedback educativo detalhado** com sinais de alerta e dicas de prevenção
- **Histórico de sessões** com métricas de progresso
- **Sistema de avaliação** com rating de dificuldade e utilidade
- **Cenários realistas** com explicações educativas completas

## 🧮 Algoritmo de Score de Reputação

### 📊 Fatores do Cálculo (Score Base: 50 pontos)

| Fator                     | Impacto           | Descrição                              |
| ------------------------- | ----------------- | -------------------------------------- |
| **Taxa de Sucesso**       | +20 a -20         | >90%: +20, 70-90%: +10, <50%: -20      |
| **Denúncias**             | -15 cada          | Penalização pesada por denúncia        |
| **Feedback Positivo**     | +15 a +10         | >80%: +15, 60-80%: +10                 |
| **Idade da Conta**        | +10 a -10         | <7 dias: -10, >365 dias: +10           |
| **Volume de Transações**  | +10 a +5          | >100: +10, 50-100: +5                  |
| **Vendedor Verificado**   | +20               | Bônus fixo para vendedores verificados |
| **Decay por Inatividade** | -1 a cada 10 dias | Após 30 dias sem transações            |

### � Sistema de Detecção de Padrões Automatizado

#### 📅 Scheduler de Análise (Execução: 5 em 5 minutos)

1. **Análise de Frequência**: Detecta >5 transações em 24h do mesmo remetente
2. **Análise de Valores Similares**: Identifica 3+ transações com mesmo valor de remetentes diferentes
3. **Análise de Destinatários**: Monitora destinatários recebendo de muitos remetentes diferentes
4. **Marcação Automática**: Transações suspeitas recebem score ≥80 e flag `isSuspicious=true`

#### ⚡ Sistema de Auto-Congelamento

- **Threshold**: 3+ denúncias recentes ativam congelamento automático
- **Priorização**: Casos de auto-congelamento recebem prioridade CRITICAL
- **Notificação**: Administradores são notificados imediatamente
- **Status**: Conta fica com status INVESTIGATING até resolução manual

## �🛡️ Segurança e Validação

- **Validação de entrada** com Bean Validation em todos os endpoints
- **Tratamento global de exceções** com respostas padronizadas
- **Logs estruturados** para auditoria e rastreabilidade completa
- **Sanitização de dados** para prevenção de ataques de injeção
- **Rate limiting implícito** via configuração de pool de threads
- **Validação de integridade** de dados entre serviços

## 📈 Monitoramento e Health Checks

- **Health checks** em todos os serviços via `/actuator/health`
- **Métricas detalhadas** via Spring Actuator (CPU, memória, DB)
- **Logs centralizados** com níveis configuráveis por serviço
- **Monitoramento de performance** de queries e comunicação entre serviços
- **Alertas automáticos** para falhas de conectividade entre serviços

## ✅ Status do Projeto - Sistema Completo

### Funcionalidades Implementadas e Operacionais

- ✅ **Arquitetura de Microsserviços** - Totalmente operacional e escalável
- ✅ **Sistema de Transações** - Processamento e análise completos
- ✅ **Sistema de Reputação** - Cálculo dinâmico de scores implementado
- ✅ **Sistema de Denúncias** - Workflow completo de investigação
- ✅ **Simulador Educativo** - Cenários e pontuação funcionais
- ✅ **Frontend Bancário Bradesco** - Interface completa implementada
- ✅ **Containerização Docker** - Multi-stage builds otimizados
- ✅ **Banco de Dados** - PostgreSQL com health checks
- ✅ **APIs REST** - Endpoints documentados e funcionais
- ✅ **Monitoramento** - Health checks e métricas via Actuator
- ✅ **Autenticação** - NextAuth.js implementado
- ✅ **Testes Automatizados** - Cobertura completa implementada
- ✅ **QR Code PIX** - Scanner e gerador funcionais
- ✅ **Dashboard Administrativo** - Interface de gestão completa

## 🎯 Funcionalidades PIX Implementadas

### ✅ Operações PIX Completas

- **Envio de PIX** - Transferências instantâneas com validação
- **Recebimento de PIX** - Processamento automático de recebimentos
- **Chaves PIX** - Gerenciamento completo de chaves (CPF, email, telefone, aleatória)
- **QR Code Dinâmico** - Geração e leitura de QR Codes PIX
- **QR Code Estático** - Códigos permanentes para recebimento
- **Validação de Chaves** - Verificação em tempo real de chaves PIX
- **Histórico de Transações** - Consulta completa de movimentações
- **Comprovantes** - Geração automática de comprovantes

### ✅ Segurança PIX Avançada

- **Análise de Risco** - Algoritmos de detecção de fraude
- **Verificação de Destinatários** - Sistema de reputação integrado
- **Alertas de Segurança** - Notificações automáticas de riscos
- **Bloqueio Preventivo** - Suspensão automática de transações suspeitas
- **Auditoria Completa** - Log detalhado de todas as operações

## 📝 Licença

Este projeto é um protótipo educacional para demonstração de conceitos de prevenção a fraudes em sistemas de pagamento.

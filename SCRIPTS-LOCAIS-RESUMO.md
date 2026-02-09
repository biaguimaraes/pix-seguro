# PIX Seguro - Scripts de Execução Local

## 📋 Resumo Executivo

Este documento apresenta os scripts criados para executar o sistema PIX Seguro localmente sem Docker, fornecendo uma alternativa robusta para máquinas que não possuem Docker instalado.

## 🎯 Objetivo

Criar uma solução de fallback completa que permita:
- ✅ Execução local de todos os microserviços
- ✅ Configuração automática do ambiente
- ✅ Verificação de pré-requisitos
- ✅ Monitoramento e troubleshooting
- ✅ Suporte a PostgreSQL e SQLite

## 📁 Scripts Criados

### 1. `check-prerequisites.bat` - Verificação de Pré-requisitos
**Função:** Verifica se todos os componentes necessários estão instalados
**Características:**
- ✅ Verifica Java 17+, Maven, Node.js, npm
- ✅ Testa conectividade PostgreSQL
- ✅ Verifica disponibilidade de portas
- ✅ Valida estrutura do projeto
- ✅ Fornece instruções de instalação detalhadas

### 2. `setup-local-environment.bat` - Configuração Inicial
**Função:** Configura o ambiente para primeira execução
**Características:**
- ✅ Cria estrutura de diretórios (logs, config)
- ✅ Gera arquivo de configuração local
- ✅ Instala dependências do frontend
- ✅ Compila projetos Java
- ✅ Configura PostgreSQL ou SQLite
- ✅ Cria scripts auxiliares

### 3. `start-pix-seguro-local.bat` - Inicialização Principal
**Função:** Inicia todo o sistema PIX Seguro localmente
**Características:**
- ✅ Verificação completa de pré-requisitos
- ✅ Compilação automática de todos os serviços
- ✅ Inicialização sequencial dos microserviços
- ✅ Configuração automática de variáveis de ambiente
- ✅ Health checks de todos os serviços
- ✅ Logs centralizados
- ✅ Suporte a PostgreSQL e SQLite

### 4. `stop-pix-seguro-local.bat` - Parada dos Serviços
**Função:** Para todos os serviços PIX Seguro
**Características:**
- ✅ Identificação automática de processos
- ✅ Parada por porta e por processo
- ✅ Fechamento de janelas de comando
- ✅ Verificação de liberação de portas
- ✅ Limpeza de arquivos temporários

### 5. `test-services-local.bat` - Teste de Conectividade
**Função:** Testa se todos os serviços estão funcionando
**Características:**
- ✅ Teste de health checks
- ✅ Verificação de endpoints principais
- ✅ Teste de comunicação entre serviços
- ✅ Validação de banco de dados
- ✅ Verificação de documentação Swagger

### 6. Scripts Auxiliares Gerados
- `view-logs.bat` - Visualização de logs
- `cleanup-local.bat` - Limpeza do ambiente

## 🔧 Funcionalidades Implementadas

### Verificação de Pré-requisitos
- **Java 17+** com verificação de versão
- **Maven 3.6+** com validação
- **Node.js 18+** com verificação de versão
- **npm** incluído com Node.js
- **PostgreSQL** com teste de conectividade
- **curl** para health checks
- **Portas disponíveis** (3000, 8081-8084, 5432)

### Configuração de Banco de Dados
- **PostgreSQL (Recomendado):**
  - Criação automática de usuário e database
  - Configurações: localhost:5432, database: pixdb, user: user, password: password
  - Teste de conectividade
- **SQLite (Fallback):**
  - Configuração automática se PostgreSQL não disponível
  - Arquivo: pixdb.sqlite na raiz do projeto

### Gerenciamento de Serviços
- **Compilação automática** de todos os microserviços
- **Inicialização sequencial** com verificação de dependências
- **Health checks** para validar funcionamento
- **Logs centralizados** em diretório dedicado
- **Variáveis de ambiente** configuradas automaticamente

### Monitoramento e Logs
- **Logs separados** por serviço em `logs/`
- **Health checks** em tempo real
- **Verificação de portas** ocupadas
- **Status de processos** Java e Node.js

## 🌐 Serviços e Portas

| Serviço | Porta | Health Check | Log |
|---------|-------|--------------|-----|
| Frontend | 3000 | http://localhost:3000 | frontend.log |
| Transaction Service | 8081 | http://localhost:8081/actuator/health | transaction-service.log |
| Reputation Service | 8082 | http://localhost:8082/actuator/health | reputation-service.log |
| Report Service | 8083 | http://localhost:8083/actuator/health | report-service.log |
| Simulator Service | 8084 | http://localhost:8084/actuator/health | simulator-service.log |

## 🔄 Fluxo de Execução

### Primeira Execução
1. `check-prerequisites.bat` - Verificar ambiente
2. `setup-local-environment.bat` - Configurar ambiente
3. `start-pix-seguro-local.bat` - Iniciar sistema

### Execuções Subsequentes
1. `start-pix-seguro-local.bat` - Iniciar sistema
2. `test-services-local.bat` - Testar conectividade (opcional)
3. `stop-pix-seguro-local.bat` - Parar sistema

## 🚨 Tratamento de Erros

### Problemas Comuns Cobertos
- **Java não encontrado** → Instruções de instalação
- **Maven não encontrado** → Links de download
- **Node.js não encontrado** → Instruções de instalação
- **PostgreSQL não disponível** → Fallback para SQLite
- **Portas ocupadas** → Liberação automática opcional
- **Falha de compilação** → Logs detalhados
- **Serviços não iniciam** → Diagnóstico e logs

### Mensagens em Português
- ✅ Todas as mensagens em português brasileiro
- ✅ Instruções claras e detalhadas
- ✅ Códigos de cores para melhor visualização
- ✅ Sugestões de solução para cada problema

## 📊 Vantagens da Solução

### Para Desenvolvedores
- **Sem dependência do Docker** - Funciona em qualquer máquina Windows
- **Configuração automática** - Mínima intervenção manual
- **Logs detalhados** - Facilita debugging
- **Flexibilidade** - Suporte a PostgreSQL e SQLite

### Para Usuários Finais
- **Interface simples** - Scripts com nomes intuitivos
- **Feedback visual** - Cores e emojis para status
- **Instruções claras** - Mensagens em português
- **Recuperação automática** - Tratamento de erros robusto

### Para Produção
- **Ambiente isolado** - Não interfere com Docker
- **Monitoramento** - Health checks e logs
- **Escalabilidade** - Cada serviço em processo separado
- **Manutenibilidade** - Scripts bem documentados

## 📖 Documentação Criada

1. **README-LOCAL.md** - Guia completo de execução local
2. **SCRIPTS-LOCAIS-RESUMO.md** - Este documento
3. **Comentários nos scripts** - Documentação inline
4. **Mensagens de ajuda** - Instruções contextuais

## 🎯 Resultados Alcançados

- ✅ **Sistema totalmente funcional** sem Docker
- ✅ **Configuração automática** de ambiente
- ✅ **Suporte a múltiplos bancos** (PostgreSQL/SQLite)
- ✅ **Monitoramento completo** com logs e health checks
- ✅ **Tratamento robusto de erros** com soluções
- ✅ **Documentação abrangente** em português
- ✅ **Interface amigável** com feedback visual
- ✅ **Compatibilidade total** com funcionalidades Docker

## 🔮 Próximos Passos Sugeridos

1. **Testes em diferentes ambientes** Windows
2. **Criação de versões Linux/Mac** dos scripts
3. **Integração com CI/CD** para testes automatizados
4. **Monitoramento avançado** com métricas
5. **Backup automático** de configurações

---

**📝 Nota:** Esta solução fornece uma alternativa completa e robusta ao Docker, mantendo todas as funcionalidades do sistema PIX Seguro em ambiente local.

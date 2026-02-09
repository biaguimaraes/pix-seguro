# PIX Seguro - Execução Local (Sem Docker)

Este guia explica como executar o sistema PIX Seguro localmente sem Docker, ideal para máquinas que não possuem Docker instalado ou para desenvolvimento local.

## 📋 Pré-requisitos

### Obrigatórios
- **Java 17+** - [Download Adoptium](https://adoptium.net/)
- **Apache Maven 3.6+** - [Download Maven](https://maven.apache.org/download.cgi)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **npm** (incluído com Node.js)

### Banco de Dados (escolha uma opção)
- **PostgreSQL 12+** - [Download PostgreSQL](https://www.postgresql.org/download/windows/) (recomendado)
- **SQLite** - Configurado automaticamente como fallback

### Opcional
- **curl** - Para verificação de saúde dos serviços (incluído no Windows 10/11)

## 🚀 Início Rápido

### 1. Verificar Pré-requisitos
```bash
check-prerequisites.bat
```

### 2. Configurar Ambiente (primeira execução)
```bash
setup-local-environment.bat
```

### 3. Iniciar Sistema
```bash
start-pix-seguro-local.bat
```

### 4. Parar Sistema
```bash
stop-pix-seguro-local.bat
```

## 📁 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `check-prerequisites.bat` | Verifica se todos os pré-requisitos estão instalados |
| `setup-local-environment.bat` | Configura o ambiente para primeira execução |
| `start-pix-seguro-local.bat` | Inicia todos os serviços localmente |
| `stop-pix-seguro-local.bat` | Para todos os serviços |
| `view-logs.bat` | Visualiza logs dos serviços |
| `cleanup-local.bat` | Limpa arquivos temporários |

## 🗄️ Configuração do Banco de Dados

### PostgreSQL (Recomendado)

1. **Instalar PostgreSQL**
   - Download: https://www.postgresql.org/download/windows/
   - Instale com configurações padrão
   - Anote a senha do usuário `postgres`

2. **Configurar Database**
   ```sql
   -- Conectar como postgres
   CREATE USER user WITH PASSWORD 'password';
   CREATE DATABASE pixdb OWNER user;
   GRANT ALL PRIVILEGES ON DATABASE pixdb TO user;
   ```

3. **Configurações Necessárias**
   - Host: `localhost`
   - Porta: `5432`
   - Database: `pixdb`
   - Usuário: `user`
   - Senha: `password`

### SQLite (Alternativa)

Se PostgreSQL não estiver disponível, o sistema pode usar SQLite:
- Configurado automaticamente
- Arquivo: `pixdb.sqlite` na raiz do projeto
- Ideal para desenvolvimento e testes

## 🌐 Serviços e Portas

| Serviço | Porta | URL | Descrição |
|---------|-------|-----|-----------|
| Frontend | 3000 | http://localhost:3000 | Interface web principal |
| Transaction Service | 8081 | http://localhost:8081 | Gerenciamento de transações |
| Reputation Service | 8082 | http://localhost:8082 | Sistema de reputação |
| Report Service | 8083 | http://localhost:8083 | Relatórios e denúncias |
| Simulator Service | 8084 | http://localhost:8084 | Simulador de cenários |

### URLs da Documentação API
- Transaction: http://localhost:8081/swagger-ui.html
- Reputation: http://localhost:8082/swagger-ui.html
- Report: http://localhost:8083/swagger-ui.html
- Simulator: http://localhost:8084/swagger-ui.html

## 📊 Monitoramento

### Logs
Os logs são salvos em `logs/`:
- `transaction-service.log`
- `reputation-service.log`
- `report-service.log`
- `simulator-service.log`
- `frontend.log`

### Visualizar Logs em Tempo Real
```bash
# PowerShell
Get-Content 'logs\transaction-service.log' -Wait

# Ou use o script
view-logs.bat
```

### Health Checks
- Transaction: http://localhost:8081/actuator/health
- Reputation: http://localhost:8082/actuator/health
- Report: http://localhost:8083/actuator/health
- Simulator: http://localhost:8084/actuator/health

## 🔧 Troubleshooting

### Problemas Comuns

#### 1. Porta já está em uso
```
❌ Porta 8081 (Transaction Service) já está em uso
```
**Solução:**
- Execute `stop-pix-seguro-local.bat`
- Ou mate o processo manualmente: `taskkill /F /PID <PID>`

#### 2. Java não encontrado
```
❌ Java não encontrado
```
**Solução:**
- Instale Java 17+: https://adoptium.net/
- Adicione ao PATH do sistema
- Reinicie o terminal

#### 3. Falha na conexão com PostgreSQL
```
❌ Falha ao configurar PostgreSQL
```
**Solução:**
- Verifique se PostgreSQL está rodando
- Confirme usuário/senha: `user`/`password`
- Ou escolha SQLite como alternativa

#### 4. Frontend não carrega
```
⏳ Aguardando Frontend...
```
**Solução:**
- Aguarde alguns minutos (primeira execução é mais lenta)
- Verifique se todos os microserviços estão rodando
- Limpe cache do navegador

#### 5. Erro de compilação Maven
```
❌ Falha ao compilar Transaction Service
```
**Solução:**
- Verifique conexão com internet
- Execute: `mvn clean install` manualmente
- Verifique versão do Java (deve ser 17+)

### Comandos de Diagnóstico

```bash
# Verificar processos Java
tasklist | find "java.exe"

# Verificar portas em uso
netstat -an | find "LISTENING"

# Verificar logs específicos
type logs\transaction-service.log

# Limpar e recompilar
mvn clean install -DskipTests
```

## 🔄 Desenvolvimento

### Reiniciar um Serviço Específico
1. Feche a janela do serviço
2. Execute `start-pix-seguro-local.bat` novamente
3. Ou inicie manualmente:
   ```bash
   cd transaction-service
   java -jar target/transaction-service-1.0.0.jar
   ```

### Modificar Configurações
Edite o arquivo `config/local.env` para personalizar:
- URLs dos serviços
- Configurações do banco
- Variáveis de ambiente

### Executar Testes
```bash
# Todos os testes
mvn test

# Serviço específico
cd transaction-service
mvn test
```

## 📚 Documentação Adicional

- [README Principal](README.md) - Documentação completa do projeto
- [Troubleshooting Docker](DOCKER-TROUBLESHOOTING.md) - Para problemas com Docker
- [Apresentação Técnica](apresentacao-tecnica-pix-seguro.md) - Arquitetura detalhada

## 🆘 Suporte

Se encontrar problemas:

1. **Verifique os logs** em `logs/`
2. **Execute diagnósticos** com `check-prerequisites.bat`
3. **Consulte este README** para soluções comuns
4. **Limpe o ambiente** com `cleanup-local.bat` e tente novamente

## 📝 Notas Importantes

- **Primeira execução**: Pode levar 5-10 minutos para compilar e iniciar
- **Desenvolvimento**: Use `npm run dev` para hot-reload do frontend
- **Produção**: Para produção, use Docker (mais estável)
- **Performance**: Execução local pode ser mais lenta que Docker
- **Segurança**: Configurações locais são para desenvolvimento apenas

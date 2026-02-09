# 🐳 PIX Seguro - Guia de Troubleshooting Docker

Este guia ajuda a resolver problemas comuns ao executar o PIX Seguro com Docker.

## 🚨 Problemas Comuns e Soluções

### 1. **Erro: "Port already in use"**

**Problema:** Uma ou mais portas já estão sendo usadas.

```
Error: bind: address already in use
```

**Solução:**

```bash
# Verificar quais processos estão usando as portas
netstat -ano | findstr "3000\|8081\|8082\|8083\|8084\|5432"

# Parar containers existentes
docker compose down

# Matar processos específicos (substitua PID pelo número do processo)
taskkill /PID <PID> /F

# Ou usar portas diferentes no docker-compose.yml
```

### 2. **Erro: "Docker daemon not running"**

**Problema:** Docker Desktop não está iniciado.

```
Cannot connect to the Docker daemon
```

**Solução:**

1. Inicie o Docker Desktop
2. Aguarde até aparecer "Docker Desktop is running"
3. Execute novamente: `docker compose up --build`

### 3. **Frontend não consegue conectar com APIs**

**Problema:** Frontend retorna erro 502 ou timeout nas chamadas de API.

**Diagnóstico:**

```bash
# Verificar se todos os serviços estão rodando
docker compose ps

# Verificar logs do frontend
docker compose logs pix-seguro-frontend

# Testar APIs diretamente
curl http://localhost:8081/actuator/health
curl http://localhost:8082/actuator/health
curl http://localhost:8083/actuator/health
curl http://localhost:8084/actuator/health
```

**Solução:**

```bash
# Aguardar todos os serviços ficarem prontos
# Execute o script de teste
powershell -ExecutionPolicy Bypass -File test-docker-integration.ps1

# Se necessário, reiniciar apenas o frontend
docker compose restart pix-seguro-frontend
```

### 4. **Erro de Build do Frontend**

**Problema:** Falha ao construir a imagem do frontend.

```
ERROR: failed to solve: process "/bin/sh -c npm run build" did not complete successfully
```

**Solução:**

```bash
# Limpar cache do Docker
docker system prune -f

# Rebuild apenas o frontend
docker compose build --no-cache pix-seguro-frontend

# Ou rebuild completo
docker compose down
docker compose up --build --force-recreate
```

### 5. **PostgreSQL não inicia**

**Problema:** Banco de dados não consegue inicializar.

```
database system was not properly shut down
```

**Solução:**

```bash
# Parar tudo e remover volumes
docker compose down --volumes

# Remover volume específico do PostgreSQL
docker volume rm pix-seguro_pgdata

# Reiniciar
docker compose up --build
```

### 6. **Serviços ficam em "Unhealthy"**

**Problema:** Health checks falham continuamente.

**Diagnóstico:**

```bash
# Verificar logs específicos
docker compose logs transaction-service
docker compose logs reputation-service
docker compose logs report-service
docker compose logs simulator-service

# Verificar conectividade interna
docker compose exec transaction-service curl http://localhost:8081/actuator/health
```

**Solução:**

```bash
# Aguardar mais tempo (primeira execução pode demorar)
# Verificar se há erros de conexão com banco

# Se persistir, reiniciar serviços específicos
docker compose restart transaction-service reputation-service
```

### 7. **Erro de Memória/Performance**

**Problema:** Sistema lento ou travando.

**Solução:**

```bash
# Verificar uso de recursos
docker stats

# Aumentar recursos do Docker Desktop:
# Settings > Resources > Advanced
# RAM: mínimo 4GB, recomendado 8GB
# CPU: mínimo 2 cores, recomendado 4 cores

# Limpar recursos não utilizados
docker system prune -a
```

### 8. **Erro de Rede entre Containers**

**Problema:** Serviços não conseguem se comunicar.

**Diagnóstico:**

```bash
# Verificar rede Docker
docker network ls
docker network inspect pix-seguro_pix-seguro-network

# Testar conectividade entre containers
docker compose exec transaction-service ping reputation-service
```

**Solução:**

```bash
# Recriar rede
docker compose down
docker network prune
docker compose up --build
```

## 🔧 Comandos de Diagnóstico

### Verificação Completa do Sistema

```bash
# Status de todos os containers
docker compose ps

# Logs de todos os serviços
docker compose logs

# Uso de recursos
docker stats --no-stream

# Verificar imagens
docker images | grep pix-seguro

# Verificar volumes
docker volume ls | grep pix-seguro

# Verificar redes
docker network ls | grep pix-seguro
```

### Limpeza Completa

```bash
# ATENÇÃO: Isso remove TODOS os dados!
docker compose down --volumes --remove-orphans
docker system prune -a --volumes
docker volume prune
docker network prune
```

### Rebuild Seletivo

```bash
# Rebuild apenas um serviço
docker compose build --no-cache transaction-service
docker compose up -d transaction-service

# Rebuild apenas o frontend
docker compose build --no-cache pix-seguro-frontend
docker compose up -d pix-seguro-frontend
```

## 📊 Monitoramento

### Verificar Health Status

```bash
# Script automatizado de verificação
powershell -ExecutionPolicy Bypass -File test-docker-integration.ps1

# Verificação manual
curl http://localhost:8081/actuator/health
curl http://localhost:8082/actuator/health
curl http://localhost:8083/actuator/health
curl http://localhost:8084/actuator/health
curl http://localhost:3000/api/health
```

### Logs em Tempo Real

```bash
# Todos os serviços
docker compose logs -f

# Serviço específico
docker compose logs -f transaction-service

# Últimas 100 linhas
docker compose logs --tail=100 pix-seguro-frontend
```

## 🆘 Quando Pedir Ajuda

Se os problemas persistirem, colete as seguintes informações:

1. **Versão do Docker:**
   ```bash
   docker --version
   docker compose version
   ```

2. **Sistema Operacional:**
   ```bash
   # Windows
   systeminfo | findstr "OS Name"
   
   # Linux/Mac
   uname -a
   ```

3. **Logs dos Serviços:**
   ```bash
   docker compose logs > pix-seguro-logs.txt
   ```

4. **Status dos Containers:**
   ```bash
   docker compose ps > pix-seguro-status.txt
   ```

5. **Configuração do Docker:**
   ```bash
   docker info > docker-info.txt
   ```

## 📞 Suporte

- **Issues:** [GitHub Issues]
- **Documentação:** README.md
- **Logs:** Sempre inclua os logs relevantes ao reportar problemas

@echo off
setlocal enabledelayedexpansion

REM PIX Seguro - Script de Inicialização Completa (Windows)
REM Este script inicia todo o ecossistema PIX Seguro com Docker

echo 🚀 Iniciando PIX Seguro - Sistema de Prevenção a Fraudes
echo ==================================================

REM Verificar se Docker está rodando
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker não está rodando. Por favor, inicie o Docker primeiro.
    pause
    exit /b 1
)

REM Verificar se Docker Compose está disponível
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose não encontrado. Por favor, instale o Docker Compose.
    pause
    exit /b 1
)

echo ✅ Docker está rodando
echo ✅ Docker Compose encontrado

REM Limpar containers anteriores (opcional)
set /p cleanup="🧹 Deseja limpar containers anteriores? (y/N): "
if /i "%cleanup%"=="y" (
    echo 🧹 Limpando containers anteriores...
    docker-compose down --volumes --remove-orphans
    docker system prune -f
)

REM Construir e iniciar os serviços
echo 🔨 Construindo e iniciando os serviços...
docker-compose up --build -d

REM Aguardar os serviços ficarem prontos
echo ⏳ Aguardando os serviços ficarem prontos...

REM Aguardar PostgreSQL
echo 🔍 Verificando PostgreSQL...
timeout /t 10 /nobreak >nul

REM Verificar microsserviços
echo 🔍 Verificando Transaction Service...
:check_transaction
curl -f -s "http://localhost:8081/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo ⏳ Aguardando Transaction Service...
    timeout /t 5 /nobreak >nul
    goto check_transaction
)
echo ✅ Transaction Service está pronto!

echo 🔍 Verificando Reputation Service...
:check_reputation
curl -f -s "http://localhost:8082/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo ⏳ Aguardando Reputation Service...
    timeout /t 5 /nobreak >nul
    goto check_reputation
)
echo ✅ Reputation Service está pronto!

echo 🔍 Verificando Report Service...
:check_report
curl -f -s "http://localhost:8083/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo ⏳ Aguardando Report Service...
    timeout /t 5 /nobreak >nul
    goto check_report
)
echo ✅ Report Service está pronto!

echo 🔍 Verificando Simulator Service...
:check_simulator
curl -f -s "http://localhost:8084/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo ⏳ Aguardando Simulator Service...
    timeout /t 5 /nobreak >nul
    goto check_simulator
)
echo ✅ Simulator Service está pronto!

REM Aguardar um pouco mais para o frontend
echo ⏳ Aguardando frontend finalizar inicialização...
timeout /t 15 /nobreak >nul

echo 🔍 Verificando PIX Seguro Frontend...
:check_frontend
curl -f -s "http://localhost:3000/api/health" >nul 2>&1
if errorlevel 1 (
    echo ⏳ Aguardando Frontend...
    timeout /t 5 /nobreak >nul
    goto check_frontend
)
echo ✅ PIX Seguro Frontend está pronto!

echo.
echo 🎉 PIX Seguro iniciado com sucesso!
echo ==================================================
echo.
echo 📊 Serviços disponíveis:
echo   🌐 Frontend:           http://localhost:3000
echo   💳 Transaction Service: http://localhost:8081
echo   🛡️  Reputation Service:  http://localhost:8082
echo   📋 Report Service:      http://localhost:8083
echo   🎮 Simulator Service:   http://localhost:8084
echo   🗄️  PostgreSQL:         localhost:5432
echo.
echo 📖 Documentação da API:
echo   💳 Transaction: http://localhost:8081/swagger-ui.html
echo   🛡️  Reputation:  http://localhost:8082/swagger-ui.html
echo   📋 Report:      http://localhost:8083/swagger-ui.html
echo   🎮 Simulator:   http://localhost:8084/swagger-ui.html
echo.
echo 🔧 Comandos úteis:
echo   📊 Ver logs:           docker-compose logs -f
echo   📊 Ver logs específico: docker-compose logs -f [service-name]
echo   ⏹️  Parar serviços:     docker-compose down
echo   🔄 Reiniciar:          docker-compose restart
echo   🧹 Limpar tudo:        docker-compose down --volumes --remove-orphans
echo.
echo ✨ Acesse o dashboard em: http://localhost:3000/dashboard
echo.
echo Pressione qualquer tecla para abrir o dashboard...
pause >nul
start http://localhost:3000/dashboard

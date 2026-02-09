@echo off
setlocal enabledelayedexpansion

REM PIX Seguro - Verificação de Pré-requisitos
REM Este script verifica se todos os pré-requisitos estão instalados
REM Versão: 1.0.0
REM Data: 2024

echo.
echo 🔍 PIX Seguro - Verificação de Pré-requisitos
echo ================================================
echo 📋 Verificando se o ambiente está pronto para execução local
echo.

REM Definir cores para output
set "GREEN=[92m"
set "RED=[91m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "RESET=[0m"

set "ALL_OK=true"

echo %BLUE%☕ Verificando Java...%RESET%
java -version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Java não encontrado%RESET%
    echo %YELLOW%📋 Requisitos:%RESET%
    echo %YELLOW%   - Java 17 ou superior%RESET%
    echo %YELLOW%   - Download: https://adoptium.net/%RESET%
    echo %YELLOW%   - Adicione ao PATH do sistema%RESET%
    set "ALL_OK=false"
) else (
    for /f "tokens=3" %%g in ('java -version 2^>^&1 ^| findstr /i "version"') do (
        set JAVA_VERSION=%%g
        set JAVA_VERSION=!JAVA_VERSION:"=!
    )
    echo %GREEN%✅ Java encontrado: !JAVA_VERSION!%RESET%
    
    REM Verificar se é Java 17+
    echo !JAVA_VERSION! | find "1.8" >nul 2>&1
    if not errorlevel 1 (
        echo %YELLOW%⚠️ Java 8 detectado - recomendado Java 17+%RESET%
    )
)

echo.
echo %BLUE%🔨 Verificando Maven...%RESET%
mvn -version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Maven não encontrado%RESET%
    echo %YELLOW%📋 Requisitos:%RESET%
    echo %YELLOW%   - Apache Maven 3.6 ou superior%RESET%
    echo %YELLOW%   - Download: https://maven.apache.org/download.cgi%RESET%
    echo %YELLOW%   - Adicione ao PATH do sistema%RESET%
    set "ALL_OK=false"
) else (
    for /f "tokens=3" %%g in ('mvn -version 2^>^&1 ^| findstr /i "Apache Maven"') do (
        set MAVEN_VERSION=%%g
    )
    echo %GREEN%✅ Maven encontrado: !MAVEN_VERSION!%RESET%
)

echo.
echo %BLUE%🟢 Verificando Node.js...%RESET%
node --version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Node.js não encontrado%RESET%
    echo %YELLOW%📋 Requisitos:%RESET%
    echo %YELLOW%   - Node.js 18 ou superior%RESET%
    echo %YELLOW%   - Download: https://nodejs.org/%RESET%
    echo %YELLOW%   - Inclui npm automaticamente%RESET%
    set "ALL_OK=false"
) else (
    for /f %%i in ('node --version') do set NODE_VERSION=%%i
    echo %GREEN%✅ Node.js encontrado: !NODE_VERSION!%RESET%
    
    REM Verificar versão do Node.js
    set "NODE_MAJOR=!NODE_VERSION:~1,2!"
    if !NODE_MAJOR! LSS 18 (
        echo %YELLOW%⚠️ Node.js !NODE_VERSION! detectado - recomendado v18+%RESET%
    )
)

echo.
echo %BLUE%📦 Verificando npm...%RESET%
npm --version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ npm não encontrado%RESET%
    echo %YELLOW%📋 Solução: Reinstale Node.js (inclui npm)%RESET%
    set "ALL_OK=false"
) else (
    for /f %%i in ('npm --version') do set NPM_VERSION=%%i
    echo %GREEN%✅ npm encontrado: !NPM_VERSION!%RESET%
)

echo.
echo %BLUE%🗄️ Verificando PostgreSQL...%RESET%
psql --version >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ PostgreSQL não encontrado no PATH%RESET%
    echo %YELLOW%📋 Opções:%RESET%
    echo %YELLOW%   1. Instalar PostgreSQL localmente%RESET%
    echo %YELLOW%      - Download: https://www.postgresql.org/download/windows/%RESET%
    echo %YELLOW%      - Configurar usuário 'user' com senha 'password'%RESET%
    echo %YELLOW%      - Criar database 'pixdb'%RESET%
    echo %YELLOW%   2. Usar SQLite (alternativa para desenvolvimento)%RESET%
    echo %YELLOW%      - Será configurado automaticamente%RESET%
    echo %YELLOW%   3. Configurar PostgreSQL existente%RESET%
    echo %YELLOW%      - Host: localhost:5432%RESET%
    echo %YELLOW%      - Database: pixdb%RESET%
    echo %YELLOW%      - User: user / Password: password%RESET%
) else (
    for /f "tokens=3" %%g in ('psql --version') do (
        set PSQL_VERSION=%%g
    )
    echo %GREEN%✅ PostgreSQL encontrado: !PSQL_VERSION!%RESET%
    
    REM Testar conexão
    echo %BLUE%🔗 Testando conexão com PostgreSQL...%RESET%
    set PGPASSWORD=password
    psql -h localhost -p 5432 -U user -d pixdb -c "SELECT 1;" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%⚠️ Não foi possível conectar ao PostgreSQL%RESET%
        echo %YELLOW%📋 Verifique se:%RESET%
        echo %YELLOW%   - PostgreSQL está rodando%RESET%
        echo %YELLOW%   - Database 'pixdb' existe%RESET%
        echo %YELLOW%   - Usuário 'user' tem acesso%RESET%
    ) else (
        echo %GREEN%✅ Conexão com PostgreSQL estabelecida%RESET%
    )
)

echo.
echo %BLUE%🌐 Verificando curl...%RESET%
curl --version >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ curl não encontrado%RESET%
    echo %YELLOW%📋 Solução:%RESET%
    echo %YELLOW%   - Windows 10/11: curl já incluído%RESET%
    echo %YELLOW%   - Versões antigas: instalar Git (inclui curl)%RESET%
    echo %YELLOW%   - Download Git: https://git-scm.com/download/win%RESET%
) else (
    echo %GREEN%✅ curl encontrado%RESET%
)

echo.
echo %BLUE%🔍 Verificando portas disponíveis...%RESET%

REM Verificar portas necessárias
call :check_port 5432 "PostgreSQL"
call :check_port 8081 "Transaction Service"
call :check_port 8082 "Reputation Service"
call :check_port 8083 "Report Service"
call :check_port 8084 "Simulator Service"
call :check_port 3000 "Frontend"

echo.
echo %BLUE%📁 Verificando estrutura do projeto...%RESET%

set "PROJECT_ROOT=%~dp0"

if not exist "%PROJECT_ROOT%pom.xml" (
    echo %RED%❌ pom.xml principal não encontrado%RESET%
    set "ALL_OK=false"
) else (
    echo %GREEN%✅ pom.xml principal encontrado%RESET%
)

if not exist "%PROJECT_ROOT%transaction-service" (
    echo %RED%❌ Diretório transaction-service não encontrado%RESET%
    set "ALL_OK=false"
) else (
    echo %GREEN%✅ transaction-service encontrado%RESET%
)

if not exist "%PROJECT_ROOT%reputation-service" (
    echo %RED%❌ Diretório reputation-service não encontrado%RESET%
    set "ALL_OK=false"
) else (
    echo %GREEN%✅ reputation-service encontrado%RESET%
)

if not exist "%PROJECT_ROOT%report-service" (
    echo %RED%❌ Diretório report-service não encontrado%RESET%
    set "ALL_OK=false"
) else (
    echo %GREEN%✅ report-service encontrado%RESET%
)

if not exist "%PROJECT_ROOT%simulator-service" (
    echo %RED%❌ Diretório simulator-service não encontrado%RESET%
    set "ALL_OK=false"
) else (
    echo %GREEN%✅ simulator-service encontrado%RESET%
)

if not exist "%PROJECT_ROOT%pix-seguro-frontend" (
    echo %RED%❌ Diretório pix-seguro-frontend não encontrado%RESET%
    set "ALL_OK=false"
) else (
    echo %GREEN%✅ pix-seguro-frontend encontrado%RESET%
)

echo.
echo ================================================================

if "%ALL_OK%"=="true" (
    echo %GREEN%🎉 Todos os pré-requisitos estão atendidos!%RESET%
    echo %GREEN%✅ O sistema está pronto para execução local%RESET%
    echo.
    echo %BLUE%🚀 Para iniciar o PIX Seguro, execute:%RESET%
    echo %YELLOW%   start-pix-seguro-local.bat%RESET%
) else (
    echo %RED%❌ Alguns pré-requisitos não foram atendidos%RESET%
    echo %YELLOW%📋 Instale os componentes faltantes e execute novamente%RESET%
    echo.
    echo %BLUE%📖 Documentação completa:%RESET%
    echo %YELLOW%   README.md do projeto%RESET%
)

echo.
pause
exit /b 0

:check_port
netstat -an | find ":%1 " | find "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo %YELLOW%⚠️ Porta %1 (%2) está ocupada%RESET%
) else (
    echo %GREEN%✅ Porta %1 (%2) disponível%RESET%
)
goto :eof

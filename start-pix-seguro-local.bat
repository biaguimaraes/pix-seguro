@echo off
setlocal enabledelayedexpansion

REM PIX Seguro - Script de Inicialização Local (Sem Docker)
REM Este script inicia todo o ecossistema PIX Seguro localmente
REM Versão: 1.0.0
REM Data: 2024

echo.
echo 🚀 PIX Seguro - Inicialização Local (Sem Docker)
echo ================================================================
echo 📋 Este script iniciará todos os serviços localmente
echo 💡 Certifique-se de ter todos os pré-requisitos instalados
echo.

REM Definir cores para output
set "GREEN=[92m"
set "RED=[91m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "RESET=[0m"

REM Definir diretórios e portas
set "PROJECT_ROOT=%~dp0"
set "FRONTEND_DIR=%PROJECT_ROOT%pix-seguro-frontend"
set "LOGS_DIR=%PROJECT_ROOT%logs"

REM Portas dos serviços
set "POSTGRES_PORT=5432"
set "TRANSACTION_PORT=8081"
set "REPUTATION_PORT=8082"
set "REPORT_PORT=8083"
set "SIMULATOR_PORT=8084"
set "FRONTEND_PORT=3000"

REM Criar diretório de logs se não existir
if not exist "%LOGS_DIR%" mkdir "%LOGS_DIR%"

echo %BLUE%🔍 Verificando pré-requisitos...%RESET%
echo.

REM Verificar Java
java -version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Java não encontrado. Por favor, instale Java 17 ou superior.%RESET%
    echo %YELLOW%💡 Download: https://adoptium.net/%RESET%
    pause
    exit /b 1
)

REM Verificar versão do Java
for /f "tokens=3" %%g in ('java -version 2^>^&1 ^| findstr /i "version"') do (
    set JAVA_VERSION=%%g
    set JAVA_VERSION=!JAVA_VERSION:"=!
)
echo %GREEN%✅ Java encontrado: %JAVA_VERSION%%RESET%

REM Verificar Maven
mvn -version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Maven não encontrado. Por favor, instale Apache Maven.%RESET%
    echo %YELLOW%💡 Download: https://maven.apache.org/download.cgi%RESET%
    pause
    exit /b 1
)
echo %GREEN%✅ Maven encontrado%RESET%

REM Verificar Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Node.js não encontrado. Por favor, instale Node.js 18 ou superior.%RESET%
    echo %YELLOW%💡 Download: https://nodejs.org/%RESET%
    pause
    exit /b 1
)

REM Verificar versão do Node.js
for /f %%i in ('node --version') do set NODE_VERSION=%%i
echo %GREEN%✅ Node.js encontrado: %NODE_VERSION%%RESET%

REM Verificar npm
npm --version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ npm não encontrado. Por favor, reinstale Node.js.%RESET%
    pause
    exit /b 1
)
echo %GREEN%✅ npm encontrado%RESET%

echo.
echo %BLUE%🔍 Verificando disponibilidade de portas...%RESET%

REM Função para verificar se porta está em uso
call :check_port %POSTGRES_PORT% "PostgreSQL"
call :check_port %TRANSACTION_PORT% "Transaction Service"
call :check_port %REPUTATION_PORT% "Reputation Service"
call :check_port %REPORT_PORT% "Report Service"
call :check_port %SIMULATOR_PORT% "Simulator Service"
call :check_port %FRONTEND_PORT% "Frontend"

echo.
echo %BLUE%🗄️ Verificando PostgreSQL...%RESET%

REM Verificar se PostgreSQL está instalado e rodando
psql --version >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ PostgreSQL não encontrado no PATH.%RESET%
    echo %YELLOW%📋 Opções disponíveis:%RESET%
    echo %YELLOW%   1. Instalar PostgreSQL localmente%RESET%
    echo %YELLOW%   2. Usar SQLite como alternativa (desenvolvimento)%RESET%
    echo %YELLOW%   3. Configurar PostgreSQL existente%RESET%
    echo.
    set /p db_choice="Escolha uma opção (1/2/3): "

    if "!db_choice!"=="2" (
        echo %BLUE%🔄 Configurando para usar SQLite...%RESET%
        set "USE_SQLITE=true"
        goto :skip_postgres_check
    )

    if "!db_choice!"=="3" (
        echo %BLUE%🔧 Configure o PostgreSQL manualmente e execute novamente.%RESET%
        echo %YELLOW%📋 Configurações necessárias:%RESET%
        echo %YELLOW%   - Host: localhost%RESET%
        echo %YELLOW%   - Porta: 5432%RESET%
        echo %YELLOW%   - Database: pixdb%RESET%
        echo %YELLOW%   - Usuário: user%RESET%
        echo %YELLOW%   - Senha: password%RESET%
        pause
        exit /b 1
    )

    echo %YELLOW%📋 Para instalar PostgreSQL:%RESET%
    echo %YELLOW%   1. Download: https://www.postgresql.org/download/windows/%RESET%
    echo %YELLOW%   2. Instale com as configurações padrão%RESET%
    echo %YELLOW%   3. Crie database 'pixdb' com usuário 'user' e senha 'password'%RESET%
    pause
    exit /b 1
)

echo %GREEN%✅ PostgreSQL encontrado%RESET%

REM Testar conexão com PostgreSQL
echo %BLUE%🔗 Testando conexão com PostgreSQL...%RESET%
set PGPASSWORD=password
psql -h localhost -p %POSTGRES_PORT% -U user -d pixdb -c "SELECT 1;" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ Não foi possível conectar ao PostgreSQL.%RESET%
    echo %YELLOW%🔧 Criando database e usuário...%RESET%

    REM Tentar criar database
    psql -h localhost -p %POSTGRES_PORT% -U postgres -c "CREATE USER user WITH PASSWORD 'password';" >nul 2>&1
    psql -h localhost -p %POSTGRES_PORT% -U postgres -c "CREATE DATABASE pixdb OWNER user;" >nul 2>&1
    psql -h localhost -p %POSTGRES_PORT% -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE pixdb TO user;" >nul 2>&1

    REM Testar novamente
    psql -h localhost -p %POSTGRES_PORT% -U user -d pixdb -c "SELECT 1;" >nul 2>&1
    if errorlevel 1 (
        echo %RED%❌ Falha ao configurar PostgreSQL. Configure manualmente.%RESET%
        pause
        exit /b 1
    )
)

echo %GREEN%✅ Conexão com PostgreSQL estabelecida%RESET%

:skip_postgres_check

echo.
echo %BLUE%📦 Instalando dependências...%RESET%
echo.

REM Instalar dependências do frontend
echo %BLUE%🌐 Instalando dependências do frontend...%RESET%
cd /d "%FRONTEND_DIR%"
if not exist "node_modules" (
    echo %YELLOW%📥 Executando npm install...%RESET%
    npm install
    if errorlevel 1 (
        echo %RED%❌ Falha ao instalar dependências do frontend%RESET%
        pause
        exit /b 1
    )
) else (
    echo %GREEN%✅ Dependências do frontend já instaladas%RESET%
)

REM Compilar projetos Java
echo %BLUE%☕ Compilando projetos Java...%RESET%
cd /d "%PROJECT_ROOT%"

echo %YELLOW%🔨 Compilando módulo common...%RESET%
cd common
mvn clean install -q
if errorlevel 1 (
    echo %RED%❌ Falha ao compilar módulo common%RESET%
    pause
    exit /b 1
)
echo %GREEN%✅ Módulo common compilado%RESET%

cd /d "%PROJECT_ROOT%"

goto :continue_script

:check_port
netstat -an | find ":%1 " | find "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo %RED%❌ Porta %1 (%2) já está em uso%RESET%
    set /p kill_process="🔧 Deseja tentar liberar a porta? (y/N): "
    if /i "!kill_process!"=="y" (
        for /f "tokens=5" %%a in ('netstat -ano ^| find ":%1 " ^| find "LISTENING"') do (
            taskkill /PID %%a /F >nul 2>&1
        )
        echo %GREEN%✅ Tentativa de liberar porta %1 concluída%RESET%
    ) else (
        echo %YELLOW%⚠️ Porta %1 permanece ocupada - pode causar conflitos%RESET%
    )
) else (
    echo %GREEN%✅ Porta %1 (%2) disponível%RESET%
)
goto :eof

:continue_script

REM Compilar cada microserviço
echo %YELLOW%🔨 Compilando Transaction Service...%RESET%
cd transaction-service
mvn clean package -DskipTests -q
if errorlevel 1 (
    echo %RED%❌ Falha ao compilar Transaction Service%RESET%
    pause
    exit /b 1
)
echo %GREEN%✅ Transaction Service compilado%RESET%

cd /d "%PROJECT_ROOT%"
echo %YELLOW%🔨 Compilando Reputation Service...%RESET%
cd reputation-service
mvn clean package -DskipTests -q
if errorlevel 1 (
    echo %RED%❌ Falha ao compilar Reputation Service%RESET%
    pause
    exit /b 1
)
echo %GREEN%✅ Reputation Service compilado%RESET%

cd /d "%PROJECT_ROOT%"
echo %YELLOW%🔨 Compilando Report Service...%RESET%
cd report-service
mvn clean package -DskipTests -q
if errorlevel 1 (
    echo %RED%❌ Falha ao compilar Report Service%RESET%
    pause
    exit /b 1
)
echo %GREEN%✅ Report Service compilado%RESET%

cd /d "%PROJECT_ROOT%"
echo %YELLOW%🔨 Compilando Simulator Service...%RESET%
cd simulator-service
mvn clean package -DskipTests -q
if errorlevel 1 (
    echo %RED%❌ Falha ao compilar Simulator Service%RESET%
    pause
    exit /b 1
)
echo %GREEN%✅ Simulator Service compilado%RESET%

cd /d "%PROJECT_ROOT%"

echo.
echo %BLUE%🚀 Iniciando serviços...%RESET%
echo.

REM Criar arquivo de PIDs para controle dos processos
set "PID_FILE=%PROJECT_ROOT%pix-seguro-local.pids"
if exist "%PID_FILE%" del "%PID_FILE%"

REM Configurar variáveis de ambiente para SQLite se necessário
if defined USE_SQLITE (
    echo %BLUE%🔄 Configurando para SQLite...%RESET%
    set "DB_URL=jdbc:sqlite:%PROJECT_ROOT%pixdb.sqlite"
    set "DB_DRIVER=org.sqlite.JDBC"
    set "DB_DIALECT=org.hibernate.dialect.SQLiteDialect"
) else (
    set "DB_URL=jdbc:postgresql://localhost:5432/pixdb"
    set "DB_DRIVER=org.postgresql.Driver"
    set "DB_DIALECT=org.hibernate.dialect.PostgreSQLDialect"
)

REM Iniciar Transaction Service
echo %BLUE%💳 Iniciando Transaction Service...%RESET%
cd /d "%PROJECT_ROOT%transaction-service"
start "Transaction Service" cmd /c "java -jar target/transaction-service-1.0.0.jar --spring.datasource.url=%DB_URL% --spring.datasource.driver-class-name=%DB_DRIVER% --spring.jpa.properties.hibernate.dialect=%DB_DIALECT% > %LOGS_DIR%\transaction-service.log 2>&1"
timeout /t 3 /nobreak >nul

REM Iniciar Reputation Service
echo %BLUE%🛡️ Iniciando Reputation Service...%RESET%
cd /d "%PROJECT_ROOT%reputation-service"
start "Reputation Service" cmd /c "java -jar target/reputation-service-1.0.0.jar --spring.datasource.url=%DB_URL% --spring.datasource.driver-class-name=%DB_DRIVER% --spring.jpa.properties.hibernate.dialect=%DB_DIALECT% > %LOGS_DIR%\reputation-service.log 2>&1"
timeout /t 3 /nobreak >nul

REM Iniciar Report Service
echo %BLUE%📋 Iniciando Report Service...%RESET%
cd /d "%PROJECT_ROOT%report-service"
start "Report Service" cmd /c "java -jar target/report-service-1.0.0.jar --spring.datasource.url=%DB_URL% --spring.datasource.driver-class-name=%DB_DRIVER% --spring.jpa.properties.hibernate.dialect=%DB_DIALECT% > %LOGS_DIR%\report-service.log 2>&1"
timeout /t 3 /nobreak >nul

REM Iniciar Simulator Service
echo %BLUE%🎮 Iniciando Simulator Service...%RESET%
cd /d "%PROJECT_ROOT%simulator-service"
start "Simulator Service" cmd /c "java -jar target/simulator-service-1.0.0.jar --spring.datasource.url=%DB_URL% --spring.datasource.driver-class-name=%DB_DRIVER% --spring.jpa.properties.hibernate.dialect=%DB_DIALECT% > %LOGS_DIR%\simulator-service.log 2>&1"
timeout /t 5 /nobreak >nul

echo.
echo %BLUE%⏳ Aguardando serviços ficarem prontos...%RESET%
echo %YELLOW%📋 Isso pode levar alguns minutos na primeira execução%RESET%
echo.

REM Aguardar Transaction Service
echo %BLUE%🔍 Verificando Transaction Service...%RESET%
:check_transaction_local
curl -f -s "http://localhost:%TRANSACTION_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⏳ Aguardando Transaction Service... (porta %TRANSACTION_PORT%)%RESET%
    timeout /t 5 /nobreak >nul
    goto check_transaction_local
)
echo %GREEN%✅ Transaction Service está pronto!%RESET%

REM Aguardar Reputation Service
echo %BLUE%🔍 Verificando Reputation Service...%RESET%
:check_reputation_local
curl -f -s "http://localhost:%REPUTATION_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⏳ Aguardando Reputation Service... (porta %REPUTATION_PORT%)%RESET%
    timeout /t 5 /nobreak >nul
    goto check_reputation_local
)
echo %GREEN%✅ Reputation Service está pronto!%RESET%

REM Aguardar Report Service
echo %BLUE%🔍 Verificando Report Service...%RESET%
:check_report_local
curl -f -s "http://localhost:%REPORT_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⏳ Aguardando Report Service... (porta %REPORT_PORT%)%RESET%
    timeout /t 5 /nobreak >nul
    goto check_report_local
)
echo %GREEN%✅ Report Service está pronto!%RESET%

REM Aguardar Simulator Service
echo %BLUE%🔍 Verificando Simulator Service...%RESET%
:check_simulator_local
curl -f -s "http://localhost:%SIMULATOR_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⏳ Aguardando Simulator Service... (porta %SIMULATOR_PORT%)%RESET%
    timeout /t 5 /nobreak >nul
    goto check_simulator_local
)
echo %GREEN%✅ Simulator Service está pronto!%RESET%

echo.
echo %BLUE%🌐 Iniciando Frontend...%RESET%
cd /d "%FRONTEND_DIR%"

REM Configurar variáveis de ambiente do frontend
set NODE_ENV=development
set NEXTAUTH_URL=http://localhost:3000
set NEXTAUTH_SECRET=pix-seguro-local-secret-key-2024
set NEXT_PUBLIC_TRANSACTION_SERVICE_URL=http://localhost:%TRANSACTION_PORT%
set NEXT_PUBLIC_REPUTATION_SERVICE_URL=http://localhost:%REPUTATION_PORT%
set NEXT_PUBLIC_REPORT_SERVICE_URL=http://localhost:%REPORT_PORT%
set NEXT_PUBLIC_SIMULATOR_SERVICE_URL=http://localhost:%SIMULATOR_PORT%

start "PIX Seguro Frontend" cmd /c "npm run dev > %LOGS_DIR%\frontend.log 2>&1"

echo %YELLOW%⏳ Aguardando frontend inicializar...%RESET%
timeout /t 15 /nobreak >nul

REM Verificar frontend
echo %BLUE%🔍 Verificando PIX Seguro Frontend...%RESET%
:check_frontend_local
curl -f -s "http://localhost:%FRONTEND_PORT%" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⏳ Aguardando Frontend... (porta %FRONTEND_PORT%)%RESET%
    timeout /t 5 /nobreak >nul
    goto check_frontend_local
)
echo %GREEN%✅ PIX Seguro Frontend está pronto!%RESET%

goto :show_success

:show_success
echo.
echo %GREEN%🎉 PIX Seguro iniciado com sucesso localmente!%RESET%
echo ================================================================
echo.
echo %BLUE%📊 Serviços disponíveis:%RESET%
echo   %GREEN%🌐 Frontend:           http://localhost:%FRONTEND_PORT%%RESET%
echo   %GREEN%💳 Transaction Service: http://localhost:%TRANSACTION_PORT%%RESET%
echo   %GREEN%🛡️  Reputation Service:  http://localhost:%REPUTATION_PORT%%RESET%
echo   %GREEN%📋 Report Service:      http://localhost:%REPORT_PORT%%RESET%
echo   %GREEN%🎮 Simulator Service:   http://localhost:%SIMULATOR_PORT%%RESET%
if not defined USE_SQLITE (
    echo   %GREEN%🗄️  PostgreSQL:         localhost:%POSTGRES_PORT%%RESET%
) else (
    echo   %GREEN%🗄️  SQLite:             %PROJECT_ROOT%pixdb.sqlite%RESET%
)
echo.
echo %BLUE%📖 Documentação da API:%RESET%
echo   %YELLOW%💳 Transaction: http://localhost:%TRANSACTION_PORT%/swagger-ui.html%RESET%
echo   %YELLOW%🛡️  Reputation:  http://localhost:%REPUTATION_PORT%/swagger-ui.html%RESET%
echo   %YELLOW%📋 Report:      http://localhost:%REPORT_PORT%/swagger-ui.html%RESET%
echo   %YELLOW%🎮 Simulator:   http://localhost:%SIMULATOR_PORT%/swagger-ui.html%RESET%
echo.
echo %BLUE%📋 Logs dos serviços:%RESET%
echo   %YELLOW%📁 Diretório de logs: %LOGS_DIR%%RESET%
echo   %YELLOW%💳 Transaction:  %LOGS_DIR%\transaction-service.log%RESET%
echo   %YELLOW%🛡️  Reputation:   %LOGS_DIR%\reputation-service.log%RESET%
echo   %YELLOW%📋 Report:       %LOGS_DIR%\report-service.log%RESET%
echo   %YELLOW%🎮 Simulator:    %LOGS_DIR%\simulator-service.log%RESET%
echo   %YELLOW%🌐 Frontend:     %LOGS_DIR%\frontend.log%RESET%
echo.
echo %BLUE%🔧 Comandos úteis:%RESET%
echo   %YELLOW%📊 Ver logs em tempo real:%RESET%
echo     %YELLOW%powershell "Get-Content '%LOGS_DIR%\transaction-service.log' -Wait"%RESET%
echo   %YELLOW%⏹️  Parar todos os serviços:%RESET%
echo     %YELLOW%stop-pix-seguro-local.bat%RESET%
echo   %YELLOW%🔄 Reiniciar um serviço específico:%RESET%
echo     %YELLOW%Feche a janela do serviço e execute este script novamente%RESET%
echo.
echo %BLUE%🚨 Troubleshooting:%RESET%
echo   %YELLOW%❓ Se algum serviço não iniciar:%RESET%
echo     %YELLOW%1. Verifique os logs na pasta 'logs'%RESET%
echo     %YELLOW%2. Certifique-se que as portas não estão ocupadas%RESET%
echo     %YELLOW%3. Verifique se o banco de dados está acessível%RESET%
echo   %YELLOW%❓ Se o frontend não carregar:%RESET%
echo     %YELLOW%1. Aguarde alguns minutos para compilação inicial%RESET%
echo     %YELLOW%2. Verifique se todos os microserviços estão rodando%RESET%
echo     %YELLOW%3. Limpe o cache do navegador%RESET%
echo.
echo %GREEN%✨ Acesse o dashboard em: http://localhost:%FRONTEND_PORT%/dashboard%RESET%
echo.
echo %BLUE%💡 Dica: Mantenha esta janela aberta para monitorar o status dos serviços%RESET%
echo %BLUE%💡 Para parar todos os serviços, execute: stop-pix-seguro-local.bat%RESET%
echo.

REM Salvar PIDs dos processos para o script de parada
echo %date% %time% - PIX Seguro Local iniciado > "%PID_FILE%"
echo Frontend: http://localhost:%FRONTEND_PORT% >> "%PID_FILE%"
echo Transaction: http://localhost:%TRANSACTION_PORT% >> "%PID_FILE%"
echo Reputation: http://localhost:%REPUTATION_PORT% >> "%PID_FILE%"
echo Report: http://localhost:%REPORT_PORT% >> "%PID_FILE%"
echo Simulator: http://localhost:%SIMULATOR_PORT% >> "%PID_FILE%"

set /p open_browser="🌐 Deseja abrir o dashboard no navegador? (Y/n): "
if /i not "%open_browser%"=="n" (
    echo %BLUE%🚀 Abrindo dashboard...%RESET%
    start http://localhost:%FRONTEND_PORT%/dashboard
)

echo.
echo %YELLOW%⏳ Pressione qualquer tecla para finalizar ou Ctrl+C para manter rodando...%RESET%
pause >nul

echo.
echo %BLUE%🛑 Finalizando PIX Seguro Local...%RESET%
echo %YELLOW%💡 Use stop-pix-seguro-local.bat para parar todos os serviços%RESET%
echo.

exit /b 0

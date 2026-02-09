@echo off
setlocal enabledelayedexpansion

REM PIX Seguro - Configuração do Ambiente Local
REM Este script configura o ambiente para execução local
REM Versão: 1.0.0
REM Data: 2024

echo.
echo ⚙️ PIX Seguro - Configuração do Ambiente Local
echo ================================================
echo 📋 Este script irá configurar o ambiente para execução local
echo.

REM Definir cores para output
set "GREEN=[92m"
set "RED=[91m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "RESET=[0m"

set "PROJECT_ROOT=%~dp0"
set "LOGS_DIR=%PROJECT_ROOT%logs"
set "CONFIG_DIR=%PROJECT_ROOT%config"

echo %BLUE%📁 Criando estrutura de diretórios...%RESET%

REM Criar diretório de logs
if not exist "%LOGS_DIR%" (
    mkdir "%LOGS_DIR%"
    echo %GREEN%✅ Diretório de logs criado: %LOGS_DIR%%RESET%
) else (
    echo %GREEN%✅ Diretório de logs já existe%RESET%
)

REM Criar diretório de configuração
if not exist "%CONFIG_DIR%" (
    mkdir "%CONFIG_DIR%"
    echo %GREEN%✅ Diretório de configuração criado: %CONFIG_DIR%%RESET%
) else (
    echo %GREEN%✅ Diretório de configuração já existe%RESET%
)

echo.
echo %BLUE%🔧 Configurando variáveis de ambiente...%RESET%

REM Criar arquivo de configuração local
set "ENV_FILE=%CONFIG_DIR%\local.env"
echo # PIX Seguro - Configurações Locais > "%ENV_FILE%"
echo # Gerado automaticamente em %date% %time% >> "%ENV_FILE%"
echo. >> "%ENV_FILE%"
echo # Database Configuration >> "%ENV_FILE%"
echo SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/pixdb >> "%ENV_FILE%"
echo SPRING_DATASOURCE_USERNAME=user >> "%ENV_FILE%"
echo SPRING_DATASOURCE_PASSWORD=password >> "%ENV_FILE%"
echo SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver >> "%ENV_FILE%"
echo SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT=org.hibernate.dialect.PostgreSQLDialect >> "%ENV_FILE%"
echo. >> "%ENV_FILE%"
echo # Service URLs >> "%ENV_FILE%"
echo TRANSACTION_SERVICE_URL=http://localhost:8081 >> "%ENV_FILE%"
echo REPUTATION_SERVICE_URL=http://localhost:8082 >> "%ENV_FILE%"
echo REPORT_SERVICE_URL=http://localhost:8083 >> "%ENV_FILE%"
echo SIMULATOR_SERVICE_URL=http://localhost:8084 >> "%ENV_FILE%"
echo. >> "%ENV_FILE%"
echo # Frontend Configuration >> "%ENV_FILE%"
echo NODE_ENV=development >> "%ENV_FILE%"
echo NEXTAUTH_URL=http://localhost:3000 >> "%ENV_FILE%"
echo NEXTAUTH_SECRET=pix-seguro-local-secret-key-2024 >> "%ENV_FILE%"
echo NEXT_PUBLIC_TRANSACTION_SERVICE_URL=http://localhost:8081 >> "%ENV_FILE%"
echo NEXT_PUBLIC_REPUTATION_SERVICE_URL=http://localhost:8082 >> "%ENV_FILE%"
echo NEXT_PUBLIC_REPORT_SERVICE_URL=http://localhost:8083 >> "%ENV_FILE%"
echo NEXT_PUBLIC_SIMULATOR_SERVICE_URL=http://localhost:8084 >> "%ENV_FILE%"

echo %GREEN%✅ Arquivo de configuração criado: %ENV_FILE%%RESET%

echo.
echo %BLUE%🗄️ Configurando banco de dados...%RESET%

REM Verificar se PostgreSQL está disponível
psql --version >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ PostgreSQL não encontrado. Configurando para SQLite...%RESET%
    
    REM Configurar para SQLite
    echo. >> "%ENV_FILE%"
    echo # SQLite Configuration (Fallback) >> "%ENV_FILE%"
    echo SPRING_DATASOURCE_URL_SQLITE=jdbc:sqlite:%PROJECT_ROOT%pixdb.sqlite >> "%ENV_FILE%"
    echo SPRING_DATASOURCE_DRIVER_CLASS_NAME_SQLITE=org.sqlite.JDBC >> "%ENV_FILE%"
    echo SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT_SQLITE=org.hibernate.dialect.SQLiteDialect >> "%ENV_FILE%"
    
    echo %GREEN%✅ Configuração SQLite adicionada%RESET%
) else (
    echo %BLUE%🔗 Testando conexão PostgreSQL...%RESET%
    set PGPASSWORD=password
    psql -h localhost -p 5432 -U user -d pixdb -c "SELECT 1;" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%⚠️ Configurando PostgreSQL...%RESET%
        
        REM Tentar criar database e usuário
        echo %BLUE%🔧 Criando database e usuário...%RESET%
        psql -h localhost -p 5432 -U postgres -c "CREATE USER user WITH PASSWORD 'password';" >nul 2>&1
        psql -h localhost -p 5432 -U postgres -c "CREATE DATABASE pixdb OWNER user;" >nul 2>&1
        psql -h localhost -p 5432 -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE pixdb TO user;" >nul 2>&1
        
        REM Testar novamente
        psql -h localhost -p 5432 -U user -d pixdb -c "SELECT 1;" >nul 2>&1
        if errorlevel 1 (
            echo %RED%❌ Falha ao configurar PostgreSQL%RESET%
            echo %YELLOW%📋 Configure manualmente ou use SQLite%RESET%
        ) else (
            echo %GREEN%✅ PostgreSQL configurado com sucesso%RESET%
        )
    ) else (
        echo %GREEN%✅ PostgreSQL já configurado%RESET%
    )
)

echo.
echo %BLUE%📦 Instalando dependências...%RESET%

REM Instalar dependências do frontend
echo %BLUE%🌐 Configurando frontend...%RESET%
cd /d "%PROJECT_ROOT%pix-seguro-frontend"

if not exist "package.json" (
    echo %RED%❌ package.json não encontrado no frontend%RESET%
    cd /d "%PROJECT_ROOT%"
    goto :skip_frontend
)

echo %YELLOW%📥 Instalando dependências do frontend...%RESET%
npm install
if errorlevel 1 (
    echo %RED%❌ Falha ao instalar dependências do frontend%RESET%
    echo %YELLOW%💡 Tente executar manualmente: cd pix-seguro-frontend && npm install%RESET%
) else (
    echo %GREEN%✅ Dependências do frontend instaladas%RESET%
)

:skip_frontend
cd /d "%PROJECT_ROOT%"

echo.
echo %BLUE%☕ Compilando projetos Java...%RESET%

REM Compilar módulo common primeiro
if exist "common\pom.xml" (
    echo %YELLOW%🔨 Compilando módulo common...%RESET%
    cd common
    mvn clean install -q
    if errorlevel 1 (
        echo %RED%❌ Falha ao compilar módulo common%RESET%
    ) else (
        echo %GREEN%✅ Módulo common compilado%RESET%
    )
    cd /d "%PROJECT_ROOT%"
)

REM Compilar cada microserviço
set "SERVICES=transaction-service reputation-service report-service simulator-service"
for %%s in (%SERVICES%) do (
    if exist "%%s\pom.xml" (
        echo %YELLOW%🔨 Compilando %%s...%RESET%
        cd %%s
        mvn clean compile -q
        if errorlevel 1 (
            echo %RED%❌ Falha ao compilar %%s%RESET%
        ) else (
            echo %GREEN%✅ %%s compilado%RESET%
        )
        cd /d "%PROJECT_ROOT%"
    )
)

echo.
echo %BLUE%📋 Criando scripts auxiliares...%RESET%

REM Criar script de visualização de logs
set "LOG_VIEWER=%PROJECT_ROOT%view-logs.bat"
echo @echo off > "%LOG_VIEWER%"
echo echo Logs do PIX Seguro Local >> "%LOG_VIEWER%"
echo echo ======================= >> "%LOG_VIEWER%"
echo echo. >> "%LOG_VIEWER%"
echo echo 1. Transaction Service >> "%LOG_VIEWER%"
echo echo 2. Reputation Service >> "%LOG_VIEWER%"
echo echo 3. Report Service >> "%LOG_VIEWER%"
echo echo 4. Simulator Service >> "%LOG_VIEWER%"
echo echo 5. Frontend >> "%LOG_VIEWER%"
echo echo 6. Todos os logs >> "%LOG_VIEWER%"
echo echo. >> "%LOG_VIEWER%"
echo set /p choice="Escolha uma opção (1-6): " >> "%LOG_VIEWER%"
echo if "%%choice%%"=="1" type "%LOGS_DIR%\transaction-service.log" >> "%LOG_VIEWER%"
echo if "%%choice%%"=="2" type "%LOGS_DIR%\reputation-service.log" >> "%LOG_VIEWER%"
echo if "%%choice%%"=="3" type "%LOGS_DIR%\report-service.log" >> "%LOG_VIEWER%"
echo if "%%choice%%"=="4" type "%LOGS_DIR%\simulator-service.log" >> "%LOG_VIEWER%"
echo if "%%choice%%"=="5" type "%LOGS_DIR%\frontend.log" >> "%LOG_VIEWER%"
echo if "%%choice%%"=="6" for %%%%f in ("%LOGS_DIR%\*.log"^) do (echo ==== %%%%~nf ==== ^& type "%%%%f" ^& echo.^) >> "%LOG_VIEWER%"
echo pause >> "%LOG_VIEWER%"

echo %GREEN%✅ Script de visualização de logs criado: view-logs.bat%RESET%

REM Criar script de limpeza
set "CLEANUP_SCRIPT=%PROJECT_ROOT%cleanup-local.bat"
echo @echo off > "%CLEANUP_SCRIPT%"
echo echo Limpando ambiente PIX Seguro Local... >> "%CLEANUP_SCRIPT%"
echo if exist "%LOGS_DIR%" rmdir /s /q "%LOGS_DIR%" >> "%CLEANUP_SCRIPT%"
echo if exist "%PROJECT_ROOT%pixdb.sqlite" del "%PROJECT_ROOT%pixdb.sqlite" >> "%CLEANUP_SCRIPT%"
echo if exist "%PROJECT_ROOT%pix-seguro-local.pids" del "%PROJECT_ROOT%pix-seguro-local.pids" >> "%CLEANUP_SCRIPT%"
echo echo Limpeza concluída! >> "%CLEANUP_SCRIPT%"
echo pause >> "%CLEANUP_SCRIPT%"

echo %GREEN%✅ Script de limpeza criado: cleanup-local.bat%RESET%

echo.
echo %GREEN%🎉 Configuração do ambiente concluída!%RESET%
echo ================================================================
echo.
echo %BLUE%📋 Arquivos criados:%RESET%
echo   %GREEN%✅ %ENV_FILE%%RESET%
echo   %GREEN%✅ %LOG_VIEWER%%RESET%
echo   %GREEN%✅ %CLEANUP_SCRIPT%%RESET%
echo   %GREEN%✅ Diretório de logs: %LOGS_DIR%%RESET%
echo.
echo %BLUE%🚀 Próximos passos:%RESET%
echo   %YELLOW%1. Execute: check-prerequisites.bat (verificar pré-requisitos)%RESET%
echo   %YELLOW%2. Execute: start-pix-seguro-local.bat (iniciar sistema)%RESET%
echo.
echo %BLUE%🔧 Scripts disponíveis:%RESET%
echo   %YELLOW%📊 check-prerequisites.bat - Verificar pré-requisitos%RESET%
echo   %YELLOW%🚀 start-pix-seguro-local.bat - Iniciar sistema%RESET%
echo   %YELLOW%🛑 stop-pix-seguro-local.bat - Parar sistema%RESET%
echo   %YELLOW%📋 view-logs.bat - Visualizar logs%RESET%
echo   %YELLOW%🧹 cleanup-local.bat - Limpar ambiente%RESET%
echo.

pause
exit /b 0

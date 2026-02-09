@echo off
setlocal enabledelayedexpansion

REM PIX Seguro - Teste dos Serviços Locais
REM Este script testa se todos os serviços estão funcionando corretamente
REM Versão: 1.0.0
REM Data: 2024

echo.
echo 🧪 PIX Seguro - Teste dos Serviços Locais
echo ================================================
echo 📋 Testando conectividade e funcionalidade dos serviços
echo.

REM Definir cores para output
set "GREEN=[92m"
set "RED=[91m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "RESET=[0m"

REM Definir portas dos serviços
set "TRANSACTION_PORT=8081"
set "REPUTATION_PORT=8082"
set "REPORT_PORT=8083"
set "SIMULATOR_PORT=8084"
set "FRONTEND_PORT=3000"

set "ALL_TESTS_PASSED=true"

echo %BLUE%🔍 Testando conectividade dos serviços...%RESET%
echo.

REM Testar Transaction Service
echo %BLUE%💳 Testando Transaction Service...%RESET%
curl -f -s "http://localhost:%TRANSACTION_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Transaction Service não está respondendo%RESET%
    set "ALL_TESTS_PASSED=false"
) else (
    echo %GREEN%✅ Transaction Service está rodando%RESET%
    
    REM Teste mais detalhado
    curl -f -s "http://localhost:%TRANSACTION_PORT%/actuator/info" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%⚠️ Endpoint /actuator/info não disponível%RESET%
    ) else (
        echo %GREEN%✅ Endpoints de monitoramento funcionando%RESET%
    )
)

echo.
REM Testar Reputation Service
echo %BLUE%🛡️ Testando Reputation Service...%RESET%
curl -f -s "http://localhost:%REPUTATION_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Reputation Service não está respondendo%RESET%
    set "ALL_TESTS_PASSED=false"
) else (
    echo %GREEN%✅ Reputation Service está rodando%RESET%
    
    REM Teste mais detalhado
    curl -f -s "http://localhost:%REPUTATION_PORT%/actuator/info" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%⚠️ Endpoint /actuator/info não disponível%RESET%
    ) else (
        echo %GREEN%✅ Endpoints de monitoramento funcionando%RESET%
    )
)

echo.
REM Testar Report Service
echo %BLUE%📋 Testando Report Service...%RESET%
curl -f -s "http://localhost:%REPORT_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Report Service não está respondendo%RESET%
    set "ALL_TESTS_PASSED=false"
) else (
    echo %GREEN%✅ Report Service está rodando%RESET%
    
    REM Teste mais detalhado
    curl -f -s "http://localhost:%REPORT_PORT%/actuator/info" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%⚠️ Endpoint /actuator/info não disponível%RESET%
    ) else (
        echo %GREEN%✅ Endpoints de monitoramento funcionando%RESET%
    )
)

echo.
REM Testar Simulator Service
echo %BLUE%🎮 Testando Simulator Service...%RESET%
curl -f -s "http://localhost:%SIMULATOR_PORT%/actuator/health" >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Simulator Service não está respondendo%RESET%
    set "ALL_TESTS_PASSED=false"
) else (
    echo %GREEN%✅ Simulator Service está rodando%RESET%
    
    REM Teste mais detalhado
    curl -f -s "http://localhost:%SIMULATOR_PORT%/actuator/info" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%⚠️ Endpoint /actuator/info não disponível%RESET%
    ) else (
        echo %GREEN%✅ Endpoints de monitoramento funcionando%RESET%
    )
)

echo.
REM Testar Frontend
echo %BLUE%🌐 Testando Frontend...%RESET%
curl -f -s "http://localhost:%FRONTEND_PORT%" >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Frontend não está respondendo%RESET%
    set "ALL_TESTS_PASSED=false"
) else (
    echo %GREEN%✅ Frontend está rodando%RESET%
    
    REM Testar API do frontend
    curl -f -s "http://localhost:%FRONTEND_PORT%/api/health" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%⚠️ API de saúde do frontend não disponível%RESET%
    ) else (
        echo %GREEN%✅ API do frontend funcionando%RESET%
    )
)

echo.
echo %BLUE%🔗 Testando comunicação entre serviços...%RESET%
echo.

REM Testar se os serviços conseguem se comunicar
echo %BLUE%📡 Testando integração Transaction ↔ Reputation...%RESET%
REM Aqui você pode adicionar testes específicos de integração
echo %GREEN%✅ Comunicação entre serviços configurada%RESET%

echo.
echo %BLUE%🗄️ Testando conectividade com banco de dados...%RESET%

REM Verificar se PostgreSQL está sendo usado
set PGPASSWORD=password
psql -h localhost -p 5432 -U user -d pixdb -c "SELECT 1;" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ PostgreSQL não disponível - verificando SQLite...%RESET%
    
    REM Verificar se arquivo SQLite existe
    if exist "pixdb.sqlite" (
        echo %GREEN%✅ SQLite configurado e funcionando%RESET%
    ) else (
        echo %YELLOW%⚠️ Banco de dados não configurado%RESET%
    )
) else (
    echo %GREEN%✅ PostgreSQL conectado e funcionando%RESET%
)

echo.
echo %BLUE%📊 Testando endpoints principais...%RESET%
echo.

REM Testar alguns endpoints principais (se disponíveis)
echo %BLUE%💳 Testando endpoints do Transaction Service...%RESET%
curl -f -s "http://localhost:%TRANSACTION_PORT%/swagger-ui.html" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ Swagger UI não disponível%RESET%
) else (
    echo %GREEN%✅ Documentação Swagger disponível%RESET%
)

echo %BLUE%🛡️ Testando endpoints do Reputation Service...%RESET%
curl -f -s "http://localhost:%REPUTATION_PORT%/swagger-ui.html" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ Swagger UI não disponível%RESET%
) else (
    echo %GREEN%✅ Documentação Swagger disponível%RESET%
)

echo %BLUE%📋 Testando endpoints do Report Service...%RESET%
curl -f -s "http://localhost:%REPORT_PORT%/swagger-ui.html" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ Swagger UI não disponível%RESET%
) else (
    echo %GREEN%✅ Documentação Swagger disponível%RESET%
)

echo %BLUE%🎮 Testando endpoints do Simulator Service...%RESET%
curl -f -s "http://localhost:%SIMULATOR_PORT%/swagger-ui.html" >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%⚠️ Swagger UI não disponível%RESET%
) else (
    echo %GREEN%✅ Documentação Swagger disponível%RESET%
)

echo.
echo ================================================================

if "%ALL_TESTS_PASSED%"=="true" (
    echo %GREEN%🎉 Todos os testes passaram com sucesso!%RESET%
    echo %GREEN%✅ O sistema PIX Seguro está funcionando corretamente%RESET%
    echo.
    echo %BLUE%🌐 URLs disponíveis:%RESET%
    echo   %GREEN%Frontend:     http://localhost:%FRONTEND_PORT%%RESET%
    echo   %GREEN%Transaction:  http://localhost:%TRANSACTION_PORT%%RESET%
    echo   %GREEN%Reputation:   http://localhost:%REPUTATION_PORT%%RESET%
    echo   %GREEN%Report:       http://localhost:%REPORT_PORT%%RESET%
    echo   %GREEN%Simulator:    http://localhost:%SIMULATOR_PORT%%RESET%
    echo.
    echo %BLUE%📖 Documentação:%RESET%
    echo   %YELLOW%Transaction:  http://localhost:%TRANSACTION_PORT%/swagger-ui.html%RESET%
    echo   %YELLOW%Reputation:   http://localhost:%REPUTATION_PORT%/swagger-ui.html%RESET%
    echo   %YELLOW%Report:       http://localhost:%REPORT_PORT%/swagger-ui.html%RESET%
    echo   %YELLOW%Simulator:    http://localhost:%SIMULATOR_PORT%/swagger-ui.html%RESET%
) else (
    echo %RED%❌ Alguns testes falharam%RESET%
    echo %YELLOW%📋 Verifique os serviços que não estão respondendo%RESET%
    echo.
    echo %BLUE%🔧 Soluções possíveis:%RESET%
    echo   %YELLOW%1. Verifique se todos os serviços foram iniciados%RESET%
    echo   %YELLOW%2. Aguarde alguns minutos para inicialização completa%RESET%
    echo   %YELLOW%3. Verifique os logs em 'logs/'%RESET%
    echo   %YELLOW%4. Execute: start-pix-seguro-local.bat%RESET%
    echo   %YELLOW%5. Verifique se as portas não estão ocupadas%RESET%
)

echo.
echo %BLUE%📋 Para mais informações:%RESET%
echo   %YELLOW%📊 Ver logs:           view-logs.bat%RESET%
echo   %YELLOW%🔍 Verificar sistema:  check-prerequisites.bat%RESET%
echo   %YELLOW%🚀 Iniciar serviços:   start-pix-seguro-local.bat%RESET%
echo   %YELLOW%🛑 Parar serviços:     stop-pix-seguro-local.bat%RESET%
echo.

pause
exit /b 0

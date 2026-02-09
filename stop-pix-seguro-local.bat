@echo off
setlocal enabledelayedexpansion

REM PIX Seguro - Script de Parada Local (Sem Docker)
REM Este script para todos os serviços PIX Seguro rodando localmente
REM Versão: 1.0.0
REM Data: 2024

echo.
echo 🛑 PIX Seguro - Parada de Serviços Locais
echo ================================================
echo 📋 Este script irá parar todos os serviços PIX Seguro
echo.

REM Definir cores para output
set "GREEN=[92m"
set "RED=[91m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "RESET=[0m"

REM Definir diretórios e portas
set "PROJECT_ROOT=%~dp0"
set "PID_FILE=%PROJECT_ROOT%pix-seguro-local.pids"

REM Portas dos serviços
set "POSTGRES_PORT=5432"
set "TRANSACTION_PORT=8081"
set "REPUTATION_PORT=8082"
set "REPORT_PORT=8083"
set "SIMULATOR_PORT=8084"
set "FRONTEND_PORT=3000"

echo %BLUE%🔍 Identificando processos PIX Seguro...%RESET%
echo.

REM Função para parar processo por porta
call :stop_by_port %TRANSACTION_PORT% "Transaction Service"
call :stop_by_port %REPUTATION_PORT% "Reputation Service"
call :stop_by_port %REPORT_PORT% "Report Service"
call :stop_by_port %SIMULATOR_PORT% "Simulator Service"
call :stop_by_port %FRONTEND_PORT% "Frontend"

echo.
echo %BLUE%🔍 Parando processos Java relacionados ao PIX Seguro...%RESET%

REM Parar processos Java específicos do PIX Seguro
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq java.exe" /fo csv ^| find "java.exe"') do (
    set "pid=%%i"
    set "pid=!pid:"=!"
    
    REM Verificar se é um processo PIX Seguro
    wmic process where "ProcessId=!pid!" get CommandLine /format:list 2>nul | find "transaction-service" >nul 2>&1
    if not errorlevel 1 (
        echo %YELLOW%🔄 Parando Transaction Service Java (PID: !pid!)...%RESET%
        taskkill /PID !pid! /F >nul 2>&1
        if not errorlevel 1 (
            echo %GREEN%✅ Transaction Service parado%RESET%
        )
    )
    
    wmic process where "ProcessId=!pid!" get CommandLine /format:list 2>nul | find "reputation-service" >nul 2>&1
    if not errorlevel 1 (
        echo %YELLOW%🔄 Parando Reputation Service Java (PID: !pid!)...%RESET%
        taskkill /PID !pid! /F >nul 2>&1
        if not errorlevel 1 (
            echo %GREEN%✅ Reputation Service parado%RESET%
        )
    )
    
    wmic process where "ProcessId=!pid!" get CommandLine /format:list 2>nul | find "report-service" >nul 2>&1
    if not errorlevel 1 (
        echo %YELLOW%🔄 Parando Report Service Java (PID: !pid!)...%RESET%
        taskkill /PID !pid! /F >nul 2>&1
        if not errorlevel 1 (
            echo %GREEN%✅ Report Service parado%RESET%
        )
    )
    
    wmic process where "ProcessId=!pid!" get CommandLine /format:list 2>nul | find "simulator-service" >nul 2>&1
    if not errorlevel 1 (
        echo %YELLOW%🔄 Parando Simulator Service Java (PID: !pid!)...%RESET%
        taskkill /PID !pid! /F >nul 2>&1
        if not errorlevel 1 (
            echo %GREEN%✅ Simulator Service parado%RESET%
        )
    )
)

echo.
echo %BLUE%🔍 Parando processos Node.js do Frontend...%RESET%

REM Parar processos Node.js do frontend
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq node.exe" /fo csv ^| find "node.exe"') do (
    set "pid=%%i"
    set "pid=!pid:"=!"
    
    REM Verificar se é o processo do frontend PIX Seguro
    wmic process where "ProcessId=!pid!" get CommandLine /format:list 2>nul | find "pix-seguro-frontend" >nul 2>&1
    if not errorlevel 1 (
        echo %YELLOW%🔄 Parando Frontend Node.js (PID: !pid!)...%RESET%
        taskkill /PID !pid! /F >nul 2>&1
        if not errorlevel 1 (
            echo %GREEN%✅ Frontend parado%RESET%
        )
    )
)

echo.
echo %BLUE%🔍 Fechando janelas de comando relacionadas...%RESET%

REM Fechar janelas específicas do PIX Seguro
taskkill /FI "WINDOWTITLE eq Transaction Service*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Reputation Service*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Report Service*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Simulator Service*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq PIX Seguro Frontend*" /F >nul 2>&1

echo %GREEN%✅ Janelas de comando fechadas%RESET%

echo.
echo %BLUE%🔍 Verificando se as portas foram liberadas...%RESET%

REM Verificar se as portas foram liberadas
call :check_port_free %TRANSACTION_PORT% "Transaction Service"
call :check_port_free %REPUTATION_PORT% "Reputation Service"
call :check_port_free %REPORT_PORT% "Report Service"
call :check_port_free %SIMULATOR_PORT% "Simulator Service"
call :check_port_free %FRONTEND_PORT% "Frontend"

echo.
echo %BLUE%🧹 Limpando arquivos temporários...%RESET%

REM Remover arquivo de PIDs
if exist "%PID_FILE%" (
    del "%PID_FILE%" >nul 2>&1
    echo %GREEN%✅ Arquivo de controle removido%RESET%
)

echo.
echo %GREEN%🎉 Todos os serviços PIX Seguro foram parados com sucesso!%RESET%
echo ================================================================
echo.
echo %BLUE%📋 Resumo:%RESET%
echo   %GREEN%✅ Serviços Java parados%RESET%
echo   %GREEN%✅ Frontend Node.js parado%RESET%
echo   %GREEN%✅ Janelas de comando fechadas%RESET%
echo   %GREEN%✅ Portas liberadas%RESET%
echo   %GREEN%✅ Arquivos temporários limpos%RESET%
echo.
echo %YELLOW%💡 Para reiniciar os serviços, execute: start-pix-seguro-local.bat%RESET%
echo.

pause
exit /b 0

:stop_by_port
netstat -ano | find ":%1 " | find "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo %YELLOW%🔄 Parando %2 (porta %1)...%RESET%
    for /f "tokens=5" %%a in ('netstat -ano ^| find ":%1 " ^| find "LISTENING"') do (
        taskkill /PID %%a /F >nul 2>&1
        if not errorlevel 1 (
            echo %GREEN%✅ %2 parado (PID: %%a)%RESET%
        ) else (
            echo %RED%❌ Falha ao parar %2 (PID: %%a)%RESET%
        )
    )
) else (
    echo %GREEN%✅ %2 não estava rodando (porta %1)%RESET%
)
goto :eof

:check_port_free
netstat -ano | find ":%1 " | find "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo %YELLOW%⚠️ Porta %1 (%2) ainda está ocupada%RESET%
) else (
    echo %GREEN%✅ Porta %1 (%2) liberada%RESET%
)
goto :eof

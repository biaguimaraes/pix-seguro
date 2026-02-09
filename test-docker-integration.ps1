# PIX Seguro - Teste de Integração Docker
# Script para verificar se todos os serviços estão funcionando corretamente

Write-Host "🧪 PIX Seguro - Teste de Integração Docker" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# Função para testar endpoint
function Test-Endpoint {
    param(
        [string]$Url,
        [string]$ServiceName,
        [int]$ExpectedStatus = 200
    )
    
    try {
        $response = Invoke-WebRequest -Uri $Url -Method GET -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -eq $ExpectedStatus) {
            Write-Host "✅ $ServiceName - OK" -ForegroundColor Green
            return $true
        } else {
            Write-Host "❌ $ServiceName - Status: $($response.StatusCode)" -ForegroundColor Red
            return $false
        }
    }
    catch {
        Write-Host "❌ $ServiceName - Erro: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Função para testar endpoint com JSON
function Test-JsonEndpoint {
    param(
        [string]$Url,
        [string]$ServiceName,
        [string]$Body,
        [string]$Method = "POST"
    )
    
    try {
        $headers = @{
            "Content-Type" = "application/json"
        }
        
        if ($Method -eq "POST") {
            $response = Invoke-WebRequest -Uri $Url -Method POST -Body $Body -Headers $headers -UseBasicParsing -TimeoutSec 10
        } else {
            $response = Invoke-WebRequest -Uri $Url -Method GET -Headers $headers -UseBasicParsing -TimeoutSec 10
        }
        
        if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
            Write-Host "✅ $ServiceName - OK" -ForegroundColor Green
            return $true
        } else {
            Write-Host "❌ $ServiceName - Status: $($response.StatusCode)" -ForegroundColor Red
            return $false
        }
    }
    catch {
        Write-Host "❌ $ServiceName - Erro: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

Write-Host ""
Write-Host "🔍 Testando Health Checks dos Serviços..." -ForegroundColor Yellow

$healthTests = @()
$healthTests += Test-Endpoint "http://localhost:8081/actuator/health" "Transaction Service Health"
$healthTests += Test-Endpoint "http://localhost:8082/actuator/health" "Reputation Service Health"
$healthTests += Test-Endpoint "http://localhost:8083/actuator/health" "Report Service Health"
$healthTests += Test-Endpoint "http://localhost:8084/actuator/health" "Simulator Service Health"
$healthTests += Test-Endpoint "http://localhost:3000/api/health" "Frontend Health"

Write-Host ""
Write-Host "🌐 Testando Frontend..." -ForegroundColor Yellow

$frontendTests = @()
$frontendTests += Test-Endpoint "http://localhost:3000" "Frontend Home Page"
$frontendTests += Test-Endpoint "http://localhost:3000/dashboard" "Frontend Dashboard"

Write-Host ""
Write-Host "🧪 Testando APIs Funcionais..." -ForegroundColor Yellow

$apiTests = @()

# Teste Transaction Service
$transactionBody = @{
    senderId = "test-user-123"
    recipientId = "test-merchant-456"
    amount = 100.50
    description = "Teste de integração Docker"
} | ConvertTo-Json

$apiTests += Test-JsonEndpoint "http://localhost:8081/transactions" "Transaction Creation" $transactionBody

# Teste Reputation Service
$apiTests += Test-Endpoint "http://localhost:8082/reputation/test-merchant-456" "Reputation Check"

# Teste Report Service
$apiTests += Test-Endpoint "http://localhost:8083/reports/pending" "Pending Reports"

# Teste Simulator Service
$simulatorBody = @{
    userId = "test-student-789"
    difficultyLevel = "BEGINNER"
    fraudType = "FAKE_PURCHASE"
} | ConvertTo-Json

$apiTests += Test-JsonEndpoint "http://localhost:8084/simulator/start" "Simulator Start" $simulatorBody

Write-Host ""
Write-Host "📊 Resultados dos Testes:" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

$totalTests = $healthTests.Count + $frontendTests.Count + $apiTests.Count
$passedTests = ($healthTests + $frontendTests + $apiTests | Where-Object { $_ -eq $true }).Count

Write-Host ""
Write-Host "Health Checks: $($healthTests | Where-Object { $_ -eq $true }).Count/$($healthTests.Count)" -ForegroundColor $(if (($healthTests | Where-Object { $_ -eq $true }).Count -eq $healthTests.Count) { "Green" } else { "Yellow" })
Write-Host "Frontend Tests: $($frontendTests | Where-Object { $_ -eq $true }).Count/$($frontendTests.Count)" -ForegroundColor $(if (($frontendTests | Where-Object { $_ -eq $true }).Count -eq $frontendTests.Count) { "Green" } else { "Yellow" })
Write-Host "API Tests: $($apiTests | Where-Object { $_ -eq $true }).Count/$($apiTests.Count)" -ForegroundColor $(if (($apiTests | Where-Object { $_ -eq $true }).Count -eq $apiTests.Count) { "Green" } else { "Yellow" })

Write-Host ""
Write-Host "Total: $passedTests/$totalTests testes aprovados" -ForegroundColor $(if ($passedTests -eq $totalTests) { "Green" } else { "Yellow" })

$successRate = [math]::Round(($passedTests / $totalTests) * 100, 2)
Write-Host "Taxa de Sucesso: $successRate%" -ForegroundColor $(if ($successRate -ge 90) { "Green" } elseif ($successRate -ge 70) { "Yellow" } else { "Red" })

Write-Host ""
if ($passedTests -eq $totalTests) {
    Write-Host "🎉 Todos os testes passaram! O sistema PIX Seguro está funcionando perfeitamente." -ForegroundColor Green
    Write-Host ""
    Write-Host "🌐 Acesse o dashboard em: http://localhost:3000/dashboard" -ForegroundColor Cyan
} else {
    Write-Host "⚠️  Alguns testes falharam. Verifique os logs dos serviços:" -ForegroundColor Yellow
    Write-Host "   docker compose logs -f" -ForegroundColor Gray
}

Write-Host ""
Write-Host "🔧 Comandos úteis:" -ForegroundColor Cyan
Write-Host "   📊 Ver logs: docker compose logs -f" -ForegroundColor Gray
Write-Host "   ⏹️  Parar: docker compose down" -ForegroundColor Gray
Write-Host "   🔄 Reiniciar: docker compose restart" -ForegroundColor Gray

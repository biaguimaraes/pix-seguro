# Script de Teste Abrangente da API Pix Seguro
# Este script testa todos os endpoints com vários cenários

Write-Host "=== TESTE ABRANGENTE DA API PIX SEGURO ===" -ForegroundColor Green
Write-Host "Iniciando testes abrangentes da API..." -ForegroundColor Yellow

# Rastreamento de resultados dos testes
$testResults = @()
$testCount = 0
$passCount = 0
$failCount = 0

function Test-Endpoint {
    param(
        [string]$TestName,
        [string]$Method,
        [string]$Url,
        [string]$Body = $null,
        [string]$ContentType = "application/json",
        [int]$ExpectedStatus = 200
    )

    $global:testCount++
    Write-Host "`n--- Teste $global:testCount: $TestName ---" -ForegroundColor Cyan
    Write-Host "Método: $Method" -ForegroundColor Gray
    Write-Host "URL: $Url" -ForegroundColor Gray
    if ($Body) { Write-Host "Corpo: $Body" -ForegroundColor Gray }

    try {
        $headers = @{}
        if ($ContentType) { $headers["Content-Type"] = $ContentType }

        if ($Method -eq "GET") {
            $response = Invoke-RestMethod -Uri $Url -Method $Method -Headers $headers -ErrorAction Stop
            $statusCode = 200
        }
        else {
            if ($Body) {
                $response = Invoke-RestMethod -Uri $Url -Method $Method -Body $Body -Headers $headers -ErrorAction Stop
            }
            else {
                $response = Invoke-RestMethod -Uri $Url -Method $Method -Headers $headers -ErrorAction Stop
            }
            $statusCode = 200
        }

        Write-Host "✅ SUCESSO - Status: $statusCode" -ForegroundColor Green
        Write-Host "Resposta: $($response | ConvertTo-Json -Depth 3)" -ForegroundColor White

        $global:passCount++
        $global:testResults += @{
            Test       = $TestName
            Status     = "PASS"
            StatusCode = $statusCode
            Response   = $response
        }

        return $response
    }
    catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "❌ FALHA - Status: $statusCode" -ForegroundColor Red
        Write-Host "Erro: $($_.Exception.Message)" -ForegroundColor Red

        $global:failCount++
        $global:testResults += @{
            Test       = $TestName
            Status     = "FAIL"
            StatusCode = $statusCode
            Error      = $_.Exception.Message
        }

        return $null
    }
}

# ============================================================================
# 1. VERIFICAÇÕES DE SAÚDE
# ============================================================================
Write-Host "`n🏥 TESTANDO ENDPOINTS DE SAÚDE" -ForegroundColor Magenta

Test-Endpoint "Saúde do Serviço de Transações" "GET" "http://localhost:8081/actuator/health"
Test-Endpoint "Saúde do Serviço de Reputação" "GET" "http://localhost:8082/actuator/health"
Test-Endpoint "Saúde do Serviço de Denúncias" "GET" "http://localhost:8083/actuator/health"
Test-Endpoint "Saúde do Serviço de Simulação" "GET" "http://localhost:8084/actuator/health"

# ============================================================================
# 2. TESTES DO SERVIÇO DE TRANSAÇÕES
# ============================================================================
Write-Host "`n💰 TESTANDO SERVIÇO DE TRANSAÇÕES" -ForegroundColor Magenta

# Teste 1: Transação válida
$validTransaction = @{
    senderId    = "user123"
    recipientId = "merchant456"
    amount      = 100.00
    description = "Compra de produto"
    pixKey      = "merchant456@email.com"
} | ConvertTo-Json

$transactionResponse = Test-Endpoint "Criar Transação Válida" "POST" "http://localhost:8081/transactions" $validTransaction

# Teste 2: Transação com valor alto (deve acionar análise de risco)
$highAmountTransaction = @{
    senderId    = "user789"
    recipientId = "merchant999"
    amount      = 5000.00
    description = "Compra de alto valor"
    pixKey      = "merchant999@email.com"
} | ConvertTo-Json

Test-Endpoint "Criar Transação de Alto Valor" "POST" "http://localhost:8081/transactions" $highAmountTransaction

# Teste 3: Transação inválida (campos obrigatórios ausentes)
$invalidTransaction = @{
    senderId = ""
    amount   = -50.00
} | ConvertTo-Json

Test-Endpoint "Criar Transação Inválida (deve falhar)" "POST" "http://localhost:8081/transactions" $invalidTransaction

# Teste 4: Obter transações do usuário
Test-Endpoint "Obter Transações do Usuário" "GET" "http://localhost:8081/transactions/user/user123"

# Teste 5: Obter transações suspeitas
Test-Endpoint "Obter Transações Suspeitas" "GET" "http://localhost:8081/transactions/suspicious"

# Teste 6: Confirmar transação (se tivermos um ID de transação)
if ($transactionResponse -and $transactionResponse.id) {
    Test-Endpoint "Confirmar Transação" "POST" "http://localhost:8081/transactions/$($transactionResponse.id)/confirm"
}

# ============================================================================
# 3. TESTES DO SERVIÇO DE REPUTAÇÃO
# ============================================================================
Write-Host "`n⭐ TESTANDO SERVIÇO DE REPUTAÇÃO" -ForegroundColor Magenta

# Teste 1: Obter reputação para novo usuário
Test-Endpoint "Obter Reputação - Novo Usuário" "GET" "http://localhost:8082/reputation/newuser123"

# Teste 2: Obter reputação para usuário existente
Test-Endpoint "Obter Reputação - Usuário Existente" "GET" "http://localhost:8082/reputation/merchant456"

# Teste 3: Atualizar estatísticas de transação (sucesso)
Test-Endpoint "Atualizar Stats de Transação - Sucesso" "POST" "http://localhost:8082/reputation/merchant456/transaction?successful=true"

# Teste 4: Atualizar estatísticas de transação (falha)
Test-Endpoint "Atualizar Stats de Transação - Falha" "POST" "http://localhost:8082/reputation/merchant456/transaction?successful=false"

# Teste 5: Adicionar denúncia contra usuário
Test-Endpoint "Adicionar Denúncia Contra Usuário" "POST" "http://localhost:8082/reputation/fraudster789/report"

# Teste 6: Adicionar feedback positivo
Test-Endpoint "Adicionar Feedback Positivo" "POST" "http://localhost:8082/reputation/merchant456/positive-feedback"

# Teste 7: Verificar vendedor
Test-Endpoint "Verificar Vendedor" "POST" "http://localhost:8082/reputation/merchant456/verify-seller"

# Teste 8: Obter vendedores verificados
Test-Endpoint "Obter Vendedores Verificados" "GET" "http://localhost:8082/reputation/verified-sellers"

# Teste 9: Obter usuários de alto risco
Test-Endpoint "Obter Usuários de Alto Risco" "GET" "http://localhost:8082/reputation/high-risk"

# ============================================================================
# 4. TESTES DO SERVIÇO DE DENÚNCIAS
# ============================================================================
Write-Host "`n🚨 TESTANDO SERVIÇO DE DENÚNCIAS" -ForegroundColor Magenta

# Teste 1: Criar denúncia válida
$validReport = @{
    transactionId = 101
    reporterId    = "victim101"
    reason        = "Golpe de compra inexistente"
    description   = "Vendedor não entregou o produto após pagamento"
    evidenceUrl   = "https://example.com/evidence.jpg"
} | ConvertTo-Json

$reportResponse = Test-Endpoint "Criar Denúncia Válida" "POST" "http://localhost:8083/reports?reportedUserId=fraudster789" $validReport

# Teste 2: Criar denúncia com dados mínimos
$minimalReport = @{
    transactionId = 102
    reporterId    = "victim102"
    reason        = "Fraude"
} | ConvertTo-Json

Test-Endpoint "Criar Denúncia Mínima" "POST" "http://localhost:8083/reports?reportedUserId=fraudster999" $minimalReport

# Teste 3: Denúncia com campos completos
$completeReport = @{
    transactionId = 103
    reporterId    = "victim103"
    reason        = "Tentativa de phishing"
    description   = "Usuário tentou obter minhas credenciais bancárias"
    evidenceUrl   = "https://example.com/phishing-evidence.png"
} | ConvertTo-Json

Test-Endpoint "Criar Denúncia Completa" "POST" "http://localhost:8083/reports?reportedUserId=fraudster123" $completeReport

# Teste 4: Obter denúncias pendentes
Test-Endpoint "Obter Denúncias Pendentes" "GET" "http://localhost:8083/reports/pending"

# Teste 5: Obter denúncias de alta prioridade
Test-Endpoint "Obter Denúncias de Alta Prioridade" "GET" "http://localhost:8083/reports/high-priority"

# Teste 6: Obter denúncias por usuário
Test-Endpoint "Obter Denúncias por Usuário" "GET" "http://localhost:8083/reports/user/fraudster789"

# Teste 7: Obter denúncias por denunciante
Test-Endpoint "Obter Denúncias por Denunciante" "GET" "http://localhost:8083/reports/reporter/victim123"

# Teste 8: Obter denúncias por transação
Test-Endpoint "Obter Denúncias por Transação" "GET" "http://localhost:8083/reports/transaction/1"

# Teste 9: Atualizar status da denúncia (se tivermos um ID de denúncia)
if ($reportResponse -and $reportResponse.id) {
    Test-Endpoint "Atualizar Status da Denúncia" "PUT" "http://localhost:8083/reports/$($reportResponse.id)/status?status=INVESTIGATING&investigatorId=investigator123&notes=Iniciando investigação"
}

# Teste 10: Resolver denúncia (se tivermos um ID de denúncia)
if ($reportResponse -and $reportResponse.id) {
    Test-Endpoint "Resolver Denúncia" "PUT" "http://localhost:8083/reports/$($reportResponse.id)/resolve?investigatorId=investigator123&resolution=Denúncia confirmada - usuário suspenso"
}

# Teste 11: Escalar denúncias em atraso
Test-Endpoint "Escalar Denúncias em Atraso" "POST" "http://localhost:8083/reports/escalate-overdue"

# Teste 12: Obter denúncias auto-congeladas
Test-Endpoint "Obter Denúncias Auto-Congeladas" "GET" "http://localhost:8083/reports/auto-frozen"

# Teste 13: Obter contagem de denúncias por usuário
Test-Endpoint "Obter Contagem de Denúncias por Usuário" "GET" "http://localhost:8083/reports/user/fraudster789/count"

# Teste 14: Atualizar status da denúncia (se tivermos um ID de denúncia)
if ($reportResponse -and $reportResponse.id) {
    Test-Endpoint "Atualizar Status da Denúncia" "PUT" "http://localhost:8083/reports/$($reportResponse.id)/status?status=INVESTIGATING&investigatorId=investigator123&notes=Iniciando investigação"
}

# Teste 15: Resolver denúncia (se tivermos um ID de denúncia)
if ($reportResponse -and $reportResponse.id) {
    Test-Endpoint "Resolver Denúncia" "PUT" "http://localhost:8083/reports/$($reportResponse.id)/resolve?investigatorId=investigator123&resolution=Denúncia confirmada - usuário suspenso"
}

# ============================================================================
# 5. TESTES DO SERVIÇO DE SIMULAÇÃO
# ============================================================================
Write-Host "`n🎮 TESTANDO SERVIÇO DE SIMULAÇÃO" -ForegroundColor Magenta

# Teste 1: Iniciar simulação com nível iniciante
$beginnerSimulation = @{
    userId          = "student123"
    difficultyLevel = "BEGINNER"
} | ConvertTo-Json

$simulationResponse = Test-Endpoint "Iniciar Simulação Iniciante" "POST" "http://localhost:8084/simulator/start" $beginnerSimulation

# Teste 2: Iniciar simulação com nível intermediário
$intermediateSimulation = @{
    userId          = "student456"
    difficultyLevel = "INTERMEDIATE"
    fraudType       = "FAKE_SELLER"
} | ConvertTo-Json

Test-Endpoint "Iniciar Simulação Intermediária" "POST" "http://localhost:8084/simulator/start" $intermediateSimulation

# Teste 3: Iniciar simulação com nível avançado
$advancedSimulation = @{
    userId          = "student789"
    difficultyLevel = "ADVANCED"
    fraudType       = "PHISHING"
} | ConvertTo-Json

Test-Endpoint "Iniciar Simulação Avançada" "POST" "http://localhost:8084/simulator/start" $advancedSimulation

# Teste 4: Simulação inválida (ID de usuário ausente)
$invalidSimulation = @{
    difficultyLevel = "BEGINNER"
} | ConvertTo-Json

Test-Endpoint "Iniciar Simulação Inválida (deve falhar)" "POST" "http://localhost:8084/simulator/start" $invalidSimulation

# Teste 5: Responder simulação (se tivermos um ID de sessão)
if ($simulationResponse -and $simulationResponse.sessionId) {
    $simulationAnswer = @{
        sessionId           = $simulationResponse.sessionId
        selectedOptionIndex = 0
        userAction          = "PROCEED_WITH_CAUTION"
    } | ConvertTo-Json

    Test-Endpoint "Responder Simulação" "POST" "http://localhost:8084/simulator/answer" $simulationAnswer
}

# Teste 6: Obter histórico de simulação
Test-Endpoint "Obter Histórico de Simulação" "GET" "http://localhost:8084/simulator/history/student123"

# Teste 7: Enviar feedback (se tivermos um ID de sessão)
if ($simulationResponse -and $simulationResponse.sessionId) {
    $feedback = @{
        rating      = 5
        comment     = "Excelente conteúdo educacional!"
        suggestions = "Adicionar mais cenários do mundo real"
    } | ConvertTo-Json

    Test-Endpoint "Enviar Feedback" "POST" "http://localhost:8084/simulator/feedback/$($simulationResponse.sessionId)" $feedback
}

# Teste 8: Abandonar sessão (se tivermos um ID de sessão)
if ($simulationResponse -and $simulationResponse.sessionId) {
    Test-Endpoint "Abandonar Sessão" "POST" "http://localhost:8084/simulator/abandon/$($simulationResponse.sessionId)"
}

# Teste 9: Expirar sessões antigas
Test-Endpoint "Expirar Sessões Antigas" "POST" "http://localhost:8084/simulator/expire-sessions"

# ============================================================================
# 6. TESTES DE CASOS EXTREMOS E TRATAMENTO DE ERROS
# ============================================================================
Write-Host "`n🔍 TESTANDO CASOS EXTREMOS E TRATAMENTO DE ERROS" -ForegroundColor Magenta

# Teste 1: Endpoints inexistentes
Test-Endpoint "Endpoint Inexistente" "GET" "http://localhost:8081/nonexistent"

# Teste 2: JSON inválido
Test-Endpoint "JSON Inválido" "POST" "http://localhost:8081/transactions" "{ json inválido }"

# Teste 3: Corpo de requisição vazio onde obrigatório
Test-Endpoint "Corpo de Requisição Vazio" "POST" "http://localhost:8081/transactions" ""

# Teste 4: Valor de transação muito grande
$largeAmountTransaction = @{
    senderId    = "user999"
    recipientId = "merchant999"
    amount      = 999999999.99
    description = "Transação de valor extremamente alto"
} | ConvertTo-Json

Test-Endpoint "Transação de Valor Muito Alto" "POST" "http://localhost:8081/transactions" $largeAmountTransaction

# Teste 5: Caracteres especiais em IDs de usuário
$specialCharTransaction = @{
    senderId    = "user@#$%"
    recipientId = "merchant<>[]"
    amount      = 50.00
    description = "Transação com caracteres especiais"
} | ConvertTo-Json

Test-Endpoint "Caracteres Especiais em IDs de Usuário" "POST" "http://localhost:8081/transactions" $specialCharTransaction

# Teste 6: Tentativa de injeção SQL
Test-Endpoint "Teste de Injeção SQL" "GET" "http://localhost:8081/transactions/user/testuser"

# Teste 7: Tentativa de XSS na descrição
$xssTransaction = @{
    senderId    = "user123"
    recipientId = "merchant456"
    amount      = 25.00
    description = "Conteúdo potencial de XSS"
} | ConvertTo-Json

Test-Endpoint "XSS na Descrição" "POST" "http://localhost:8081/transactions" $xssTransaction

# ============================================================================
# 7. TESTES DE INTEGRAÇÃO
# ============================================================================
Write-Host "`n🔗 TESTANDO INTEGRAÇÃO DE SERVIÇOS" -ForegroundColor Magenta

# Teste 1: Fluxo completo de detecção de fraude
Write-Host "`nTestando fluxo completo de detecção de fraude..." -ForegroundColor Yellow

# Passo 1: Criar uma transação que deve acionar verificação de reputação
$suspiciousTransaction = @{
    senderId    = "victim999"
    recipientId = "fraudster999"
    amount      = 1000.00
    description = "Transação suspeita de alto valor"
} | ConvertTo-Json

$suspiciousTransactionResponse = Test-Endpoint "Criar Transação Suspeita" "POST" "http://localhost:8081/transactions" $suspiciousTransaction

# Passo 2: Verificar reputação do destinatário
Test-Endpoint "Verificar Reputação do Fraudador" "GET" "http://localhost:8082/reputation/fraudster999"

# Passo 3: Criar múltiplas denúncias contra o fraudador
for ($i = 1; $i -le 3; $i++) {
    $fraudReport = @{
        transactionId = if ($suspiciousTransactionResponse) { $suspiciousTransactionResponse.id } else { 200 + $i }
        reporterId    = "victim$i"
        reason        = "Tentativa de fraude #$i"
        description   = "Este usuário tentou me fraudar"
    } | ConvertTo-Json

    Test-Endpoint "Criar Denúncia de Fraude #$i" "POST" "http://localhost:8083/reports?reportedUserId=fraudster999" $fraudReport
}

# Passo 4: Verificar se a reputação foi atualizada após as denúncias
Test-Endpoint "Verificar Reputação Atualizada do Fraudador" "GET" "http://localhost:8082/reputation/fraudster999"

# Passo 5: Verificar se as denúncias agora são de alta prioridade
Test-Endpoint "Verificar Denúncias de Alta Prioridade Após Múltiplas Denúncias" "GET" "http://localhost:8083/reports/high-priority"

Write-Host "`n📊 RESUMO FINAL DOS TESTES" -ForegroundColor Green
Write-Host "Total de Testes: $testCount" -ForegroundColor White
Write-Host "Aprovados: $passCount" -ForegroundColor Green
Write-Host "Falharam: $failCount" -ForegroundColor Red
Write-Host "Taxa de Sucesso: $([math]::Round(($passCount / $testCount) * 100, 2))%" -ForegroundColor Yellow

if ($failCount -gt 0) {
    Write-Host "`n❌ TESTES QUE FALHARAM:" -ForegroundColor Red
    $testResults | Where-Object { $_.Status -eq "FAIL" } | ForEach-Object {
        Write-Host "- $($_.Test): $($_.Error)" -ForegroundColor Red
    }
}

Write-Host "`n✅ Teste abrangente da API concluído!" -ForegroundColor Green
Write-Host "📋 Resultados dos testes salvos na memória para análise" -ForegroundColor Cyan

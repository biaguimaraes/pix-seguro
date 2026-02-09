#!/bin/bash

# PIX Seguro - Script de Inicialização Completa
# Este script inicia todo o ecossistema PIX Seguro com Docker

set -e

echo "🚀 Iniciando PIX Seguro - Sistema de Prevenção a Fraudes"
echo "=================================================="

# Verificar se Docker está rodando
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker não está rodando. Por favor, inicie o Docker primeiro."
    exit 1
fi

# Verificar se Docker Compose está disponível
if ! command -v docker-compose > /dev/null 2>&1; then
    echo "❌ Docker Compose não encontrado. Por favor, instale o Docker Compose."
    exit 1
fi

echo "✅ Docker está rodando"
echo "✅ Docker Compose encontrado"

# Limpar containers anteriores (opcional)
read -p "🧹 Deseja limpar containers anteriores? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🧹 Limpando containers anteriores..."
    docker-compose down --volumes --remove-orphans
    docker system prune -f
fi

# Construir e iniciar os serviços
echo "🔨 Construindo e iniciando os serviços..."
docker-compose up --build -d

# Aguardar os serviços ficarem prontos
echo "⏳ Aguardando os serviços ficarem prontos..."

# Função para verificar se um serviço está saudável
check_service() {
    local service_name=$1
    local url=$2
    local max_attempts=30
    local attempt=1

    echo "🔍 Verificando $service_name..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "$url" > /dev/null 2>&1; then
            echo "✅ $service_name está pronto!"
            return 0
        fi
        
        echo "⏳ Tentativa $attempt/$max_attempts - Aguardando $service_name..."
        sleep 5
        attempt=$((attempt + 1))
    done
    
    echo "❌ $service_name não ficou pronto após $max_attempts tentativas"
    return 1
}

# Verificar cada serviço
echo ""
echo "🔍 Verificando status dos serviços..."

# Aguardar PostgreSQL
echo "🔍 Verificando PostgreSQL..."
sleep 10

# Verificar microsserviços
check_service "Transaction Service" "http://localhost:8081/actuator/health"
check_service "Reputation Service" "http://localhost:8082/actuator/health"
check_service "Report Service" "http://localhost:8083/actuator/health"
check_service "Simulator Service" "http://localhost:8084/actuator/health"

# Aguardar um pouco mais para o frontend
echo "⏳ Aguardando frontend finalizar inicialização..."
sleep 15

check_service "PIX Seguro Frontend" "http://localhost:3000/api/health"

echo ""
echo "🎉 PIX Seguro iniciado com sucesso!"
echo "=================================================="
echo ""
echo "📊 Serviços disponíveis:"
echo "  🌐 Frontend:           http://localhost:3000"
echo "  💳 Transaction Service: http://localhost:8081"
echo "  🛡️  Reputation Service:  http://localhost:8082"
echo "  📋 Report Service:      http://localhost:8083"
echo "  🎮 Simulator Service:   http://localhost:8084"
echo "  🗄️  PostgreSQL:         localhost:5432"
echo ""
echo "📖 Documentação da API:"
echo "  💳 Transaction: http://localhost:8081/swagger-ui.html"
echo "  🛡️  Reputation:  http://localhost:8082/swagger-ui.html"
echo "  📋 Report:      http://localhost:8083/swagger-ui.html"
echo "  🎮 Simulator:   http://localhost:8084/swagger-ui.html"
echo ""
echo "🔧 Comandos úteis:"
echo "  📊 Ver logs:           docker-compose logs -f"
echo "  📊 Ver logs específico: docker-compose logs -f [service-name]"
echo "  ⏹️  Parar serviços:     docker-compose down"
echo "  🔄 Reiniciar:          docker-compose restart"
echo "  🧹 Limpar tudo:        docker-compose down --volumes --remove-orphans"
echo ""
echo "✨ Acesse o dashboard em: http://localhost:3000/dashboard"

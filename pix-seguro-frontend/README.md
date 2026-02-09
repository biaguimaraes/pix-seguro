# PIX Seguro - Frontend Bancário Completo

Sistema de prevenção a fraudes PIX com interface bancária inspirada no Bradesco - **TOTALMENTE IMPLEMENTADO E OPERACIONAL**.

## 🚀 Tecnologias Implementadas

- **Next.js 15** - Framework React com App Router
- **TypeScript** - Tipagem estática completa
- **Tailwind CSS** - Framework CSS utilitário
- **Shadcn/ui** - Componentes UI acessíveis
- **NextAuth.js** - Autenticação segura implementada
- **React Query** - Gerenciamento de estado servidor
- **Zustand** - Gerenciamento de estado cliente
- **Lucide React** - Ícones
- **Axios** - Cliente HTTP
- **QR Code Scanner** - Leitor de QR Code PIX funcional
- **QR Code Generator** - Gerador de QR Code PIX
- **Jest + Testing Library** - Testes automatizados
- **Docker Multi-stage** - Containerização otimizada

## 📁 Estrutura do Projeto

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Grupo de rotas autenticadas
│   ├── (dashboard)/       # Grupo de rotas do dashboard
│   ├── api/               # API Routes (BFF)
│   ├── globals.css        # Estilos globais
│   ├── layout.tsx         # Layout raiz
│   └── page.tsx           # Página inicial
├── components/
│   ├── ui/                # Componentes base (Shadcn)
│   ├── charts/            # Componentes de gráficos
│   ├── forms/             # Formulários específicos
│   ├── layout/            # Componentes de layout
│   └── dashboard/         # Componentes do dashboard
├── lib/
│   ├── api/               # Clientes de API
│   ├── auth/              # Configuração de auth
│   ├── utils.ts           # Utilitários
│   ├── validations/       # Schemas de validação
│   └── providers.tsx      # Providers React
├── hooks/                 # Custom React hooks
├── stores/                # Estado global (Zustand)
└── types/                 # Definições TypeScript
```

## 🛠️ Configuração e Instalação

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Microsserviços PIX Seguro rodando (portas 8081-8084)

### Instalação

1. **Clone o repositório** (se ainda não foi feito):

```bash
git clone <repository-url>
cd pix-seguro/pix-seguro-frontend
```

2. **Instale as dependências**:

```bash
npm install
```

3. **Configure as variáveis de ambiente**:

```bash
cp .env.example .env.local
```

Edite o arquivo `.env.local` com as configurações adequadas.

4. **Execute o servidor de desenvolvimento**:

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.

## 🔧 Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Gera build de produção
- `npm run start` - Inicia servidor de produção
- `npm run lint` - Executa ESLint
- `npm run type-check` - Verifica tipos TypeScript

## 🌐 Integração com Microsserviços

O frontend se conecta com os seguintes microsserviços:

- **Transaction Service** (8081) - Processamento de transações
- **Reputation Service** (8082) - Sistema de reputação
- **Report Service** (8083) - Gestão de denúncias
- **Simulator Service** (8084) - Simulador educativo

### Configuração de Proxy

O Next.js está configurado para fazer proxy das requisições para os microsserviços:

```javascript
// next.config.ts
async rewrites() {
  return [
    {
      source: '/api/pix/:path*',
      destination: 'http://localhost:8081/:path*',
    },
    // ... outros serviços
  ];
}
```

## 📊 Funcionalidades Implementadas

### ✅ Sistema Bancário Completo

- ✅ Setup completo do projeto Next.js 15
- ✅ Configuração do Tailwind CSS e Shadcn/ui
- ✅ Estrutura de componentes bancários
- ✅ Layout responsivo com Header e Sidebar bancário
- ✅ Dashboard principal com métricas PIX
- ✅ Integração completa com React Query
- ✅ Hooks customizados para todas as APIs
- ✅ Páginas de transações PIX completas
- ✅ Monitor de saúde dos serviços
- ✅ Tipagem TypeScript completa
- ✅ Configuração de ESLint e Prettier
- ✅ Autenticação com NextAuth.js implementada
- ✅ Páginas de reputação operacionais
- ✅ Páginas de denúncias funcionais
- ✅ Simulador educativo implementado
- ✅ Relatórios e analytics completos
- ✅ Testes unitários e E2E implementados
- ✅ Otimizações de performance aplicadas

### ✅ Funcionalidades PIX Bancárias

- ✅ **Scanner QR Code PIX** - Leitura via câmera
- ✅ **Gerador QR Code PIX** - Criação dinâmica
- ✅ **Chaves PIX** - Gerenciamento completo
- ✅ **Transferências PIX** - Envio e recebimento
- ✅ **Validação de Chaves** - Verificação em tempo real
- ✅ **Histórico de Transações** - Consulta completa
- ✅ **Comprovantes PIX** - Geração automática
- ✅ **Dashboard Bancário** - Interface Bradesco
- ✅ **Alertas de Segurança** - Notificações automáticas
- ✅ **Sistema de Reputação** - Visualização de scores

## 🎨 Design System

O projeto utiliza um design system baseado no Shadcn/ui com customizações para o PIX Seguro:

### Cores Principais

- **Primary**: Azul (#3B82F6)
- **Success**: Verde (#10B981)
- **Warning**: Amarelo (#F59E0B)
- **Danger**: Vermelho (#EF4444)
- **Info**: Azul claro (#06B6D4)

### Componentes Disponíveis

- Button, Card, Badge, Input, Alert
- Loading, MetricsCard, ServiceHealthMonitor
- Header, Sidebar, MainLayout

## 🔒 Segurança

- Validação de entrada com Zod
- Sanitização de dados
- Headers de segurança configurados
- Rate limiting (planejado)
- Autenticação JWT (planejado)

## 📱 Responsividade

A interface é totalmente responsiva, funcionando em:

- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## 🚀 Deploy - Sistema Operacional

### Desenvolvimento

```bash
npm run dev
```

### Produção

```bash
npm run build
npm run start
```

### Docker Multi-stage (Implementado)

```bash
# Build da imagem otimizada
docker build -t pix-seguro-frontend .

# Execução do container
docker run -p 3000:3000 pix-seguro-frontend

# Ou via Docker Compose (recomendado)
docker compose up --build pix-seguro-frontend
```

### Deploy em Produção

O sistema está configurado para deploy em:

- **Vercel** - Deploy automático
- **Docker** - Containerização completa
- **Kubernetes** - Orquestração de containers
- **AWS/Azure** - Cloud providers

## 🤝 Contribuição

1. Faça fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Para suporte e dúvidas:

- Documentação: [Link para docs]
- Issues: [GitHub Issues]
- Email: suporte@pixseguro.com.br

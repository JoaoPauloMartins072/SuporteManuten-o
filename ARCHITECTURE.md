# 🏗️ Arquitetura do Sistema - React Native Offline-First

## 📋 Visão Geral

Este documento descreve a arquitetura completa do sistema **Iba.Projeto.AllTec.Mobile.ReactNative**, uma aplicação mobile offline-first para gestão de Ordens de Serviço.

## 🎯 Princípios Arquiteturais

### **1. Offline-First**
- **Cache local** como fonte primária de dados
- **Sincronização inteligente** quando online
- **Resiliência** a falhas de conectividade

### **2. Clean Architecture**
- **Separação de responsabilidades** clara
- **Dependências unidirecionais** (UI → Hooks → Services → Database)
- **Testabilidade** em todas as camadas

### **3. Component-Based Design**
- **Componentes reutilizáveis** e modulares
- **Responsividade** mobile/web
- **Padrões consistentes** em todo o sistema

### **4. Estados EF (Estados de Formulário)**
- **RASCUNHO**: Formulário em edição, pode ser modificado
- **ENVIADO**: Formulário enviado, aguardando confirmação
- **TRAVADO**: Formulário finalizado, não pode ser modificado
- **Validação visual** para campos obrigatórios
- **Controle de estado** por seção do formulário

---

## 🏛️ **Arquitetura de Camadas**

### **Diagrama de Alto Nível:**
```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Screens   │ │ Components  │ │ Navigation  │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│                     Business Logic                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │    Hooks    │ │  Contexts   │ │   Utils     │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│                      Data Layer                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │  Services   │ │  Database   │ │    API      │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure                           │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Logging   │ │  Offline    │ │  Platform   │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 **Presentation Layer**

### **1. Screens (Telas)**
```
src/screens/
├── HomeScreen.tsx           # Tela principal
├── LoginScreen.tsx          # Autenticação
├── DetalheOrdem.tsx        # Detalhes da ordem (com Estados EF)
├── FormularioOrdem.tsx     # Formulário principal (com useSmartCache)
├── Procedimento.tsx        # Procedimentos (com Estados EF)
├── Comissionamento.tsx     # Cálculos de comissão (com useSmartCache)
├── OsAgendados.tsx         # Lista de ordens
├── ProfileScreen.tsx        # Perfil do usuário
├── SettingsScreen.tsx       # Configurações
└── LogoutScreen.tsx         # Logout
```

### **2. Components (Componentes)**
```
src/components/
├── common/                  # Componentes comuns
│   ├── Select.tsx          # Select unificado web/mobile
│   └── CustomScrollView.tsx # ScrollView customizado
├── mobile/                  # Componentes específicos mobile
│   └── DatePickerMobile.tsx # DatePicker mobile
├── web/                     # Componentes específicos web
│   └── DatePickerWeb.tsx   # DatePicker web
├── conditional/             # Componentes condicionais
│   ├── DatePicker.tsx      # DatePicker responsivo
│   └── ResponsiveNavigation.tsx # Navegação responsiva
├── OfflineStatusBar.tsx     # Barra de status offline
├── LoggingControlPanel.tsx  # Painel de controle de logs
├── ImageUploader.tsx        # Upload de imagens
├── Camera.tsx               # Componente de câmera
└── Procedimento.tsx         # Procedimentos
```

### **3. Navigation**
```
src/navigation/
└── AppNavigator.tsx         # Navegação principal
```

---

## 🧠 **Business Logic Layer**

### **1. Hooks Customizados**
```
src/hooks/
├── offline/                 # Hooks do sistema offline
│   ├── useOfflineSystem.ts  # Hook principal offline
│   ├── useLocalStore.ts     # Armazenamento local
│   ├── useOutboxSync.ts     # Sincronização de fila
│   ├── useConnectivity.ts   # Detecção de conectividade
│   └── index.ts             # Exportações
├── useAuth.tsx              # Autenticação
├── useOfflineMode.ts        # Modo offline
├── usePlatform.ts           # Detecção de plataforma
├── useResponsive.ts         # Design responsivo
├── useSessionManager.ts     # Gestão de sessões
└── useSmartCache.ts         # Cache inteligente
```

### **2. Contextos React**
```
src/context/
├── AuthContext.tsx          # Contexto de autenticação
├── CacheSyncContext.tsx     # Sincronização de cache
├── ErrorContext.tsx         # Gestão de erros
└── SessionManagerContext.tsx # Gestão de sessões
```

### **3. Utilitários**
```
src/utils/
├── date-utils.ts            # Utilitários de data
├── platformDetection.ts     # Detecção de plataforma
└── sync/                    # Sincronização
    └── syncAlgorithm.ts     # Algoritmo de sincronização
```

---

## 💾 **Data Layer**

### **1. Services (Serviços)**
```
src/services/
├── api.ts                   # Cliente HTTP
├── authService.ts           # Serviço de autenticação
├── connectivityService.ts   # Serviço de conectividade
├── orderService.ts          # Serviço de ordens
├── quizService.ts           # Serviço de questionários (ORGANIZADO POR FORMULÁRIO)
│   ├── fetchQuizData()      # Formulário de Ordem (tabela Quiz)
│   ├── fetchProcedimentoQuestions() # Procedimentos (filtro QuizReports)
│   └── fetchComissionamentoQuestions() # Comissionamento (filtro QuizReports)
├── responseService.ts       # Serviço de respostas
├── quizResponseService.ts   # Respostas de questionários
├── offlineImageService.ts   # Serviço de imagens offline
├── offlineOrderService.ts   # Serviço de ordens offline
├── offlineQuizService.ts    # Serviço de questionários offline
├── offlineResponseService.ts # Serviço de respostas offline
```

### **2. Organização dos Serviços por Formulário**
**Para evitar conflitos e mistura de dados, os serviços estão organizados por formulário:**

#### **Formulário de Ordem:**
- **Tabela:** `Quiz`
- **Função:** `fetchQuizData()`
- **Respostas:** `QuizResponse`
- **Imagens:** `QuizResponseImagens`

#### **Procedimentos:**
- **Tabela:** `QuizReports` (filtrado)
- **Função:** `fetchProcedimentoQuestions()`
- **Filtro:** Exclui `IdPai: 1, 6` e `Id: 1, 6`
- **Respostas:** `QuizReportResponse`
- **Imagens:** `QuizReportResponseImage`

#### **Comissionamento:**
- **Tabela:** `QuizReports` (filtrado)
- **Função:** `fetchComissionamentoQuestions()`
- **Filtro:** Apenas `IdPai: 1, 6` e `Id: 1, 6`
- **Respostas:** `QuizReportResponse`
- **Estrutura:** Selects (sem upload de imagens)
├── sessionManager.ts        # Gestor de sessões
├── syncService.ts           # Serviço de sincronização
├── tokenService.ts          # Gestor de tokens
└── database/                # Serviços de banco
    ├── databaseService.ts   # Serviço principal do banco
    └── schema.ts            # Esquema do banco
```

### **2. Database (Banco de Dados)**
```
src/services/database/
├── databaseService.ts       # Serviço principal SQLite
├── schema.ts                # Esquema das tabelas
└── offlineDatabase.ts       # Banco offline
```

### **3. API (Interface de Programação)**
```
src/services/api.ts          # Cliente HTTP unificado
```

---

## 🔧 **Infrastructure Layer**

### **1. Logging System**
```
src/config/
├── loggingConfig.ts         # Configuração de logging
└── offlineConfig.ts         # Configuração offline

src/utils/logging/
└── logger.ts                # Sistema AppLogger
```

### **2. Offline System**
```
src/config/offlineConfig.ts  # Configurações offline
src/hooks/offline/           # Hooks offline
src/services/                 # Serviços offline
```

### **3. Platform Detection**
```
src/utils/platformDetection.ts # Detecção de plataforma
src/hooks/usePlatform.ts     # Hook de plataforma
```

---

## 🔄 **Fluxo de Dados**

### **1. Fluxo de Leitura (Read Flow)**
```
User Action → Component → Hook → Service → Database/Cache
     ↓           ↓         ↓       ↓           ↓
   Touch     useState   useQuery  API Call   SQLite
     ↓           ↓         ↓       ↓           ↓
   Update    Re-render  Data     Response    Local Data
```

### **2. Fluxo de Escrita (Write Flow)**
```
User Input → Component → Hook → Service → Outbox → Sync
     ↓          ↓         ↓       ↓         ↓      ↓
   Form      useState   useMutation API    Queue  API
     ↓          ↓         ↓       ↓         ↓      ↓
  Validate   Update     Optimistic  Save   Pending Success
```

### **3. Fluxo Offline**
```
Offline Action → Local Save → Outbox Queue → Sync When Online
      ↓            ↓            ↓              ↓
   User Input   SQLite      Pending Items   API Calls
      ↓            ↓            ↓              ↓
   Immediate    Cache      Retry Logic    Success
   Feedback     Update     Error Handling  Update Cache
```

---

## 🗄️ **Estrutura do Banco de Dados**

### **1. Tabelas Principais**
```sql
-- Formulários
CREATE TABLE forms (
  id INTEGER PRIMARY KEY,
  order_service_id INTEGER NOT NULL,
  form_type TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON
  version TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  etag TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE(order_service_id, form_type)
);

-- Respostas
CREATE TABLE answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_service_id INTEGER NOT NULL,
  quiz_id INTEGER NOT NULL,
  form_type TEXT NOT NULL,
  response TEXT NOT NULL,
  reprovacao BOOLEAN NOT NULL DEFAULT 0,
  observacao TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(order_service_id, quiz_id, form_type)
);

-- Outbox (Fila de Sincronização)
CREATE TABLE outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL UNIQUE, -- UUID para idempotência
  kind TEXT NOT NULL CHECK (kind IN ('answer', 'attachment')),
  payload TEXT NOT NULL, -- JSON
  file_path TEXT,
  status TEXT NOT NULL DEFAULT 'queued',
  retry_count INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  next_retry_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Estado de Sincronização
CREATE TABLE sync_state (
  resource_type TEXT PRIMARY KEY,
  last_sync_at INTEGER NOT NULL,
  etag TEXT,
  version TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
```

### **2. Índices de Performance**
```sql
-- Índices para consultas frequentes
CREATE INDEX idx_forms_order_service ON forms(order_service_id);
CREATE INDEX idx_answers_order_service ON answers(order_service_id);
CREATE INDEX idx_outbox_status ON outbox(status);
CREATE INDEX idx_outbox_next_retry ON outbox(next_retry_at);
```

---

## 🔐 **Sistema de Autenticação**

### **1. Fluxo de Login**
```
User Credentials → AuthService → API → Token → LocalStorage → Context
       ↓              ↓         ↓      ↓         ↓          ↓
   Username/Pass   Validate  Server  JWT     Persist    Global State
       ↓              ↓         ↓      ↓         ↓          ↓
   Form Input    Hash Check  Response Parse  Cache    Available
```

### **2. Gestão de Tokens**
```
Token Expiry → Refresh Token → New Token → Update Context
     ↓            ↓             ↓           ↓
   Check      API Call      Parse        Re-render
     ↓            ↓             ↓           ↓
   Expired    Server      Validate      Components
```

### **3. Sessões Persistentes**
```
App Start → Check LocalStorage → Validate Token → Restore Session
    ↓            ↓                ↓              ↓
  Launch      Read Cache      API Check      User Logged In
    ↓            ↓                ↓              ↓
  Splash      Token Found    Valid/Invalid   Dashboard/Login
```

---

## 📱 **Responsividade e Plataformas**

### **1. Detecção de Plataforma**
```typescript
// Hook unificado para detecção de plataforma
const usePlatform = () => {
  const isWeb = Platform.OS === 'web';
  const isMobile = Platform.OS === 'ios' || Platform.OS === 'android';
  const isIOS = Platform.OS === 'ios';
  const isAndroid = Platform.OS === 'android';
  
  return { isWeb, isMobile, isIOS, isAndroid };
};
```

### **2. Componentes Condicionais**
```typescript
// Renderização condicional baseada na plataforma
const DatePicker = () => {
  const { isWeb, isMobile } = usePlatform();
  
  if (isWeb) {
    return <DatePickerWeb />;
  }
  
  if (isMobile) {
    return <DatePickerMobile />;
  }
  
  return <DatePickerFallback />;
};
```

### **3. Estilos Responsivos**
```typescript
// Hook para design responsivo
const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  
  const isTablet = width >= 768;
  const isDesktop = width >= 1024;
  const isMobile = width < 768;
  
  return { isTablet, isDesktop, isMobile, width, height };
};
```

---

## 🚀 **Performance e Otimizações**

### **1. Cache Strategy**
```
Memory Cache → SQLite → API
     ↓           ↓      ↓
   Fastest    Fast    Slow
     ↓           ↓      ↓
   Limited    Persistent Network
   Capacity   Storage  Dependent
```

### **2. Lazy Loading**
```typescript
// Carregamento preguiçoso de componentes
const LazyComponent = lazy(() => import('./HeavyComponent'));

// Suspense para loading states
<Suspense fallback={<LoadingSpinner />}>
  <LazyComponent />
</Suspense>
```

### **3. Memoização**
```typescript
// Memoização de cálculos pesados
const expensiveValue = useMemo(() => {
  return heavyCalculation(data);
}, [data]);

// Callbacks memoizados
const handleClick = useCallback(() => {
  // Lógica do clique
}, [dependencies]);
```

---

## 🔍 **Sistema de Logging**

### **1. Estrutura de Logs**
```typescript
// Logs estruturados com categorias
logForm('form_submitted', 'formulario_ordem', {
  formId: '123',
  timestamp: Date.now(),
  userId: 'user456'
});

logError('FormularioOrdem', 'Erro na submissão', {
  error: error.message,
  formData: formData,
  timestamp: Date.now()
});
```

### **2. Controle Granular**
```typescript
// Configuração por módulo e subcategoria
const loggingConfig = {
  general: true,
  offline: {
    database: true,
    images: true,
    sync: true,
    hook: false  // Desativado para hooks
  },
  auth: {
    token: false,  // Desativado para tokens
    login: true,
    permissions: true
  }
};
```

### **3. Painel de Controle**
```
LoggingControlPanel → LoggingManager → Config → AppLogger
       ↓                ↓              ↓         ↓
   UI Controls     Singleton      Settings   Log Output
       ↓                ↓              ↓         ↓
   Toggle Switches  Global State   Persist   Console/File
```

---

## 🔄 **Sistema de Sincronização**

### **1. Algoritmo de Sincronização**
```
1. Check Connectivity → 2. Process Outbox → 3. Sync Data → 4. Update Cache
       ↓                       ↓              ↓            ↓
   Online/Offline        Pending Items    API Calls    Local State
       ↓                       ↓              ↓            ↓
   Continue/Queue        Process Queue    Success/Error  Re-render
```

### **2. Resolução de Conflitos**
```
Conflict Detection → Merge Strategy → Resolution → Update
       ↓               ↓              ↓          ↓
   Version Check    Last Write    Choose Best   Apply
       ↓               ↓              ↓          ↓
   Timestamp        User Input    Server Data   Cache
```

### **3. Retry Logic**
```
Failed Request → Increment Retry → Exponential Backoff → Max Retries
      ↓              ↓               ↓                    ↓
   Error 500      Retry Count    Wait Time          Give Up
      ↓              ↓               ↓                    ↓
   Log Error      +1 Counter    2^retry * base     User Alert
```

---

## 🧪 **Testabilidade**

### **1. Estrutura de Testes**
```
src/
├── __tests__/               # Testes
│   ├── components/          # Testes de componentes
│   ├── hooks/               # Testes de hooks
│   ├── services/            # Testes de serviços
│   └── utils/               # Testes de utilitários
├── __mocks__/               # Mocks e fixtures
└── test-utils/              # Utilitários de teste
```

### **2. Testes Unitários**
```typescript
// Teste de hook isolado
describe('useOfflineMode', () => {
  it('should initialize offline mode correctly', () => {
    const { result } = renderHook(() => useOfflineMode(config));
    expect(result.current.isOnline).toBe(false);
  });
});
```

### **3. Testes de Integração**
```typescript
// Teste de fluxo completo
describe('Form Submission Flow', () => {
  it('should submit form and sync when online', async () => {
    // Setup
    // Action
    // Assert
  });
});
```

---

## 🔮 **Roadmap de Arquitetura**

### **v2.1.0 - Performance & Testing**
- [ ] **Testes unitários** para todos os hooks
- [ ] **Testes de integração** para fluxos críticos
- [ ] **Benchmarks** de performance
- [ ] **Otimizações** de renderização

### **v2.2.0 - Features Avançadas**
- [ ] **PWA** para web
- [ ] **Push notifications** offline
- [ ] **Analytics** de uso
- [ ] **A/B Testing** framework

### **v2.3.0 - DevOps & CI/CD**
- [ ] **Pipeline automatizado** de deploy
- [ ] **Code coverage** reports
- [ ] **Security scanning** automático
- [ ] **Performance monitoring** em produção

---

## 📚 **Recursos Adicionais**

### **Documentação:**
- **[README.md](README.md)** - Visão geral do projeto
- **[CHANGELOG.md](CHANGELOG.md)** - Histórico de mudanças
- **[REFACTORING_GUIDE.md](REFACTORING_GUIDE.md)** - Guia das melhorias

### **Guias de Arquitetura:**
- **[Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)** - Robert C. Martin
- **[React Architecture](https://react.dev/learn)** - Documentação oficial
- **[Offline-First Design](https://offlinefirst.org/)** - Princípios offline-first

---

## 🤝 **Contribuição para Arquitetura**

Para contribuir com melhorias arquiteturais:
1. **Analise** o impacto da mudança
2. **Documente** a proposta
3. **Implemente** com testes
4. **Valide** performance
5. **Atualize** documentação

---

**⭐ Esta arquitetura fornece uma base sólida para crescimento e manutenção do projeto.**

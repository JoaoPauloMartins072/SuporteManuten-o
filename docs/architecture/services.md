# ⚙️ Arquitetura de Serviços

## 📋 Visão Geral

Este documento descreve a arquitetura e organização dos serviços do sistema AllTec Mobile, seguindo princípios de separação de responsabilidades e reutilização.

## 🏗️ Estrutura de Serviços

### **Hierarquia de Serviços:**
```
src/services/
├── api.ts                    # Configuração da API
├── authService.ts           # Autenticação
├── connectivityService.ts   # Conectividade
├── tokenService.ts          # Gerenciamento de tokens
├── sessionManager.ts        # Gerenciamento de sessão
├── syncService.ts           # Sincronização
├── simpleCacheService.ts    # Cache simples
├── database/                # Serviços de banco
│   ├── databaseService.ts   # Serviço principal do banco
│   └── schema.ts            # Schema do banco
├── offline/                 # Serviços offline
│   ├── offlineDatabase.ts   # Banco offline
│   ├── offlineDownloadService.ts # Download offline
│   ├── offlineImageService.ts    # Imagens offline
│   ├── offlineOrderService.ts    # Ordens offline
│   └── offlineResponseService.ts # Respostas offline
├── quiz/                    # Serviços de quiz
│   ├── quizService.ts       # Serviço principal de quiz
│   ├── quizResponseService.ts # Respostas de quiz
│   └── responseService.ts   # Serviço de respostas
├── image/                   # Serviços de imagem
│   └── imageBase64Service.ts # Conversão base64
└── order/                   # Serviços de ordem
    └── orderService.ts      # Serviço de ordens
```

## 🎯 Princípios de Design

### **1. Separação de Responsabilidades**
- **API Services**: Comunicação com servidor
- **Offline Services**: Armazenamento local
- **Business Services**: Lógica de negócio
- **Utility Services**: Funções auxiliares

### **2. Padrão Repository**
- **Abstração**: Interface única para acesso a dados
- **Implementação**: Diferentes implementações (API, Cache, Offline)
- **Transparência**: Cliente não sabe a origem dos dados

### **3. Singleton Pattern**
- **Instâncias Únicas**: Serviços compartilhados
- **Estado Global**: Estado consistente entre componentes
- **Performance**: Evita múltiplas instâncias

## 🔧 Serviços Principais

### **1. API Service**

#### **Responsabilidades:**
- Configuração do Axios
- Interceptadores de requisição/resposta
- Tratamento de erros global
- Headers de autenticação

#### **Implementação:**
```typescript
// src/services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.API_BASE_URL,
  timeout: 30000,
});

// Interceptador de requisição
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptador de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirecionar para login
      clearToken();
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);

export default api;
```

### **2. OfflineDownloadService**

#### **Responsabilidades:**
- Download de OS completas
- Armazenamento local de dados
- Verificação de status de download
- Remoção de dados baixados

#### **Implementação:**
```typescript
// src/services/offlineDownloadService.ts
export class OfflineDownloadService {
  private static instance: OfflineDownloadService;
  private downloads: Map<number, DownloadedOSData> = new Map();

  static getInstance(): OfflineDownloadService {
    if (!OfflineDownloadService.instance) {
      OfflineDownloadService.instance = new OfflineDownloadService();
    }
    return OfflineDownloadService.instance;
  }

  async downloadOS(orderServiceId: number): Promise<DownloadedOSData> {
    // Lógica de download
  }

  async isOSDownloaded(orderServiceId: number): Promise<boolean> {
    // Verificar se OS está baixada
  }

  async removeDownloadedOS(orderServiceId: number): Promise<void> {
    // Remover OS baixada
  }
}
```

### **3. ImageBase64Service**

#### **Responsabilidades:**
- Conversão de URI para base64
- Conversão de base64 para URI
- Compressão de imagens
- Suporte multiplataforma

#### **Implementação:**
```typescript
// src/services/imageBase64Service.ts
export class ImageBase64Service {
  static async convertUriToBase64(uri: string): Promise<string> {
    if (Platform.OS === 'web') {
      return this.convertUriToBase64Web(uri);
    } else {
      return this.convertUriToBase64Mobile(uri);
    }
  }

  static async compressImage(uri: string, options: CompressionOptions): Promise<string> {
    // Lógica de compressão
  }

  static convertBase64ToUri(base64: string): string {
    return `data:image/jpeg;base64,${base64}`;
  }
}
```

### **4. DatabaseService**

#### **Responsabilidades:**
- Gerenciamento do banco SQLite
- Operações CRUD
- Transações
- Migrações

#### **Implementação:**
```typescript
// src/services/database/databaseService.ts
export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLiteDatabase | null = null;

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async initialize(): Promise<void> {
    // Inicializar banco
  }

  async saveFormData(data: FormData): Promise<void> {
    // Salvar dados do formulário
  }

  async getFormData(orderServiceId: number): Promise<FormData | null> {
    // Buscar dados do formulário
  }
}
```

## 🔄 Padrões de Comunicação

### **1. Service Layer Pattern**
```typescript
// Camada de serviço entre UI e dados
class OrderService {
  async getOrderDetails(orderId: number): Promise<Order> {
    // Tentar API primeiro
    try {
      const order = await api.get(`/orders/${orderId}`);
      await this.cacheService.save(order);
      return order;
    } catch (error) {
      // Fallback para cache
      return await this.cacheService.get(orderId);
    }
  }
}
```

### **2. Repository Pattern**
```typescript
// Interface para acesso a dados
interface OrderRepository {
  getById(id: number): Promise<Order>;
  save(order: Order): Promise<void>;
  delete(id: number): Promise<void>;
}

// Implementação para API
class ApiOrderRepository implements OrderRepository {
  async getById(id: number): Promise<Order> {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  }
}

// Implementação para cache
class CacheOrderRepository implements OrderRepository {
  async getById(id: number): Promise<Order> {
    return await cache.get(`order_${id}`);
  }
}
```

### **3. Observer Pattern**
```typescript
// Serviço observável
class SyncService {
  private observers: SyncObserver[] = [];

  addObserver(observer: SyncObserver): void {
    this.observers.push(observer);
  }

  notifySyncComplete(result: SyncResult): void {
    this.observers.forEach(observer => {
      observer.onSyncComplete(result);
    });
  }
}
```

## 🎯 Padrões de Dados

### **1. Data Transfer Objects (DTOs)**
```typescript
// DTOs para comunicação com API
interface OrderServiceDTO {
  id: number;
  numeroOrdemServico: string;
  nomeCliente: string;
  endereco: string;
  status: string;
  data: string;
}

// DTOs para cache local
interface CachedOrderDTO extends OrderServiceDTO {
  cachedAt: string;
  expiresAt: string;
}
```

### **2. Mappers**
```typescript
// Mapper entre DTOs e entidades
class OrderMapper {
  static fromDTO(dto: OrderServiceDTO): Order {
    return {
      id: dto.id,
      orderNumber: dto.numeroOrdemServico,
      clientName: dto.nomeCliente,
      address: dto.endereco,
      status: dto.status,
      date: new Date(dto.data),
    };
  }

  static toDTO(order: Order): OrderServiceDTO {
    return {
      id: order.id,
      numeroOrdemServico: order.orderNumber,
      nomeCliente: order.clientName,
      endereco: order.address,
      status: order.status,
      data: order.date.toISOString(),
    };
  }
}
```

### **3. Validators**
```typescript
// Validadores para dados
class OrderValidator {
  static validate(order: Order): ValidationResult {
    const errors: string[] = [];

    if (!order.orderNumber) {
      errors.push('Número da ordem é obrigatório');
    }

    if (!order.clientName) {
      errors.push('Nome do cliente é obrigatório');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
```

## 🔧 Configuração e Inicialização

### **1. Service Container**
```typescript
// Container de serviços
class ServiceContainer {
  private services: Map<string, any> = new Map();

  register<T>(name: string, service: T): void {
    this.services.set(name, service);
  }

  get<T>(name: string): T {
    const service = this.services.get(name);
    if (!service) {
      throw new Error(`Service ${name} not found`);
    }
    return service;
  }
}

// Uso
const container = new ServiceContainer();
container.register('apiService', new ApiService());
container.register('cacheService', new CacheService());
```

### **2. Dependency Injection**
```typescript
// Injeção de dependências
class OrderService {
  constructor(
    private apiService: ApiService,
    private cacheService: CacheService,
    private validator: OrderValidator
  ) {}

  async getOrder(id: number): Promise<Order> {
    // Usar dependências injetadas
  }
}
```

### **3. Service Initialization**
```typescript
// Inicialização de serviços
export const initializeServices = async (): Promise<void> => {
  try {
    await DatabaseService.getInstance().initialize();
    await SyncService.getInstance().initialize();
    await CacheService.getInstance().initialize();
    
    console.log('✅ Serviços inicializados com sucesso');
  } catch (error) {
    console.error('❌ Erro ao inicializar serviços:', error);
    throw error;
  }
};
```

## 📊 Monitoramento e Logging

### **1. Service Metrics**
```typescript
// Métricas de serviços
class ServiceMetrics {
  private static metrics: Map<string, number> = new Map();

  static increment(serviceName: string, operation: string): void {
    const key = `${serviceName}.${operation}`;
    const current = this.metrics.get(key) || 0;
    this.metrics.set(key, current + 1);
  }

  static getMetrics(): Record<string, number> {
    return Object.fromEntries(this.metrics);
  }
}
```

### **2. Error Tracking**
```typescript
// Rastreamento de erros
class ErrorTracker {
  static trackError(service: string, operation: string, error: Error): void {
    console.error(`[${service}] ${operation}:`, error);
    
    // Enviar para serviço de monitoramento
    if (process.env.NODE_ENV === 'production') {
      this.sendToMonitoring(service, operation, error);
    }
  }
}
```

### **3. Performance Monitoring**
```typescript
// Monitoramento de performance
class PerformanceMonitor {
  static async measure<T>(
    service: string,
    operation: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const start = Date.now();
    
    try {
      const result = await fn();
      const duration = Date.now() - start;
      
      console.log(`[${service}] ${operation}: ${duration}ms`);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`[${service}] ${operation} failed: ${duration}ms`, error);
      throw error;
    }
  }
}
```

## 🚀 Boas Práticas

### **1. Nomenclatura**
- **Classes**: PascalCase (ex: `OrderService`)
- **Métodos**: camelCase (ex: `getOrderDetails`)
- **Constantes**: UPPER_SNAKE_CASE (ex: `API_BASE_URL`)
- **Interfaces**: PascalCase com sufixo (ex: `OrderRepository`)

### **2. Error Handling**
```typescript
// Tratamento consistente de erros
class ServiceError extends Error {
  constructor(
    message: string,
    public service: string,
    public operation: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'ServiceError';
  }
}

// Uso
try {
  await this.performOperation();
} catch (error) {
  throw new ServiceError(
    'Falha na operação',
    'OrderService',
    'getOrderDetails',
    error
  );
}
```

### **3. Caching Strategy**
```typescript
// Estratégia de cache
class CacheStrategy {
  static getTTL(operation: string): number {
    const ttlMap = {
      'getOrderDetails': 300000, // 5 minutos
      'getFormData': 600000,     // 10 minutos
      'getImages': 1800000,      // 30 minutos
    };
    
    return ttlMap[operation] || 60000; // 1 minuto padrão
  }
}
```

### **4. Testing**
```typescript
// Testes de serviços
describe('OrderService', () => {
  let orderService: OrderService;
  let mockApiService: jest.Mocked<ApiService>;
  let mockCacheService: jest.Mocked<CacheService>;

  beforeEach(() => {
    mockApiService = createMockApiService();
    mockCacheService = createMockCacheService();
    orderService = new OrderService(mockApiService, mockCacheService);
  });

  it('should get order from API when online', async () => {
    // Test implementation
  });

  it('should fallback to cache when API fails', async () => {
    // Test implementation
  });
});
```

## 🔮 Roadmap

### **Próximas Melhorias**
- **Service Mesh**: Comunicação entre serviços
- **Circuit Breaker**: Proteção contra falhas
- **Rate Limiting**: Controle de taxa de requisições
- **Health Checks**: Verificação de saúde dos serviços

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

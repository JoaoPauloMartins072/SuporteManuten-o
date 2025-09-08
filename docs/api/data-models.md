# 📊 Modelos de Dados

## 📋 Visão Geral

Este documento descreve todos os modelos de dados utilizados no sistema AllTec Mobile, incluindo interfaces TypeScript e exemplos de uso.

## 🏗️ Estrutura de Dados

### **Organização:**
```
src/types/interfaces/
├── AuthContextInterfaces.ts      # Interfaces de autenticação
├── CameraInterfaces.ts           # Interfaces de câmera
├── ComissionamentoPropsInterfaces.ts # Interfaces de comissionamento
├── FormularioInterfaces.ts       # Interfaces de formulário
├── IAgendamento.ts              # Interface de agendamento
├── ImageUploaderInterfaces.ts    # Interfaces de upload de imagem
├── NavigationTypes.ts            # Tipos de navegação
├── OsAgendadosInterfaces.ts      # Interfaces de OS agendadas
├── ProcedimentoInterfaces.ts     # Interfaces de procedimento
├── QuizImageResponseGetByOrderServiceOutputDto.ts # DTO de resposta
└── ResponseInterface.ts          # Interface de resposta
```

## 🔐 Autenticação

### **User Interface**
```typescript
interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}
```

### **AuthContext Interface**
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}
```

### **Login Request**
```typescript
interface LoginRequest {
  username: string;
  password: string;
}
```

### **Login Response**
```typescript
interface LoginResponse {
  token: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}
```

## 📋 Ordens de Serviço

### **OrdemDeServico Interface**
```typescript
interface OrdemDeServico {
  id: number;
  numeroOrdemServico: string;
  nomeCliente: string;
  endereco: string;
  telefone?: string;
  email?: string;
  status: string;
  data: string;
  protocolo: string;
  observacoes?: string;
  tecnico: {
    id: number;
    nome: string;
    telefone: string;
  };
  equipamentos: Equipamento[];
  servicos: Servico[];
  createdAt: string;
  updatedAt: string;
}
```

### **Equipamento Interface**
```typescript
interface Equipamento {
  id: number;
  nome: string;
  modelo: string;
  serial: string;
  marca: string;
  tipo: string;
  status: string;
  observacoes?: string;
}
```

### **Servico Interface**
```typescript
interface Servico {
  id: number;
  nome: string;
  descricao: string;
  tipo: string;
  valor: number;
  status: string;
  observacoes?: string;
}
```

### **OrdemDeServicoApiResponse**
```typescript
interface OrdemDeServicoApiResponse {
  data: OrdemDeServico[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

## 📝 Formulários

### **FormularioOrdemProps**
```typescript
interface FormularioOrdemProps {
  orderServiceId: number;
}
```

### **FormularioOrdemData**
```typescript
interface FormularioOrdemData extends QuizApiResponse {
  perguntaImagens: PerguntaImagem[];
}
```

### **QuizApiResponse**
```typescript
interface QuizApiResponse {
  items: Array<{
    id: number;
    pergunta: string;
    tipo: string;
    obrigatorio: boolean;
    opcoes?: string[];
  }>;
  resultado: string;
}
```

### **PerguntaImagem**
```typescript
interface PerguntaImagem {
  idPergunta: number;
  imagemUri: string;
  mimeType?: string;
  fileSize?: number;
  width?: number;
  height?: number;
}
```

### **FormData**
```typescript
interface FormData {
  text?: string;
  comentario?: string;
  imagens?: string[];
  createdAt?: string;
  updatedAt?: string;
}
```

## 🔧 Procedimentos

### **ProcedimentoProps**
```typescript
interface ProcedimentoProps {
  orderServiceId: number;
}
```

### **ProcedimentoData**
```typescript
interface ProcedimentoData {
  items: QuizImageItem[];
  resultado: string;
}
```

### **QuizImageItem**
```typescript
interface QuizImageItem {
  id: number;
  idPai: number;
  pergunta: string;
  tipo: string;
  obrigatorio: boolean;
  opcoes?: string[];
  imagens?: string[];
}
```

### **PerguntaImagem (Procedimento)**
```typescript
interface PerguntaImagem {
  idPergunta: number;
  imagemUri: string;
  mimeType?: string;
  fileSize?: number;
  width?: number;
  height?: number;
}
```

## 💰 Comissionamento

### **ComissionamentoProps**
```typescript
interface ComissionamentoProps {
  orderServiceId: number;
}
```

### **ComissionamentoData**
```typescript
interface ComissionamentoData {
  items: QuizImageItem[];
  formData: { [key: number]: string };
}
```

## 🖼️ Imagens

### **ImageUploaderProps**
```typescript
interface ImageUploaderProps {
  imagensUris: string[];
  onUpload: (imageUri: string) => void;
  onDelete: (imageUri: string) => void;
  maxImages?: number;
  disabled?: boolean;
}
```

### **ImageBase64Data**
```typescript
interface ImageBase64Data {
  id: string;
  fileName: string;
  base64: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  compressed?: boolean;
}
```

### **AssinaturaBase64Data**
```typescript
interface AssinaturaBase64Data {
  id: string;
  fileName: string;
  base64: string;
  mimeType: string;
  size: number;
  width: number;
  height: number;
  compressed: boolean;
}
```

## 📷 Câmera

### **CameraProps**
```typescript
interface CameraProps {
  onPhotoTaken: (uri: string) => void;
  onClose: () => void;
  visible: boolean;
}
```

### **CameraState**
```typescript
interface CameraState {
  hasPermission: boolean;
  type: 'back' | 'front';
  flashMode: 'off' | 'on' | 'auto';
  isRecording: boolean;
}
```

## 🧭 Navegação

### **NavigationTypes**
```typescript
type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  OsAgendados: undefined;
  DetalheOrdem: { orderServiceId: number };
  FormularioOrdem: { orderServiceId: number };
  Procedimento: { orderServiceId: number };
  Comissionamento: { orderServiceId: number };
  Assinatura: { orderServiceId: number };
  Profile: undefined;
  Settings: undefined;
  Logout: undefined;
};

type DrawerParamList = {
  Main: undefined;
  Profile: undefined;
  Settings: undefined;
  Logout: undefined;
};
```

### **Navigation Props**
```typescript
interface NavigationProps {
  navigation: NavigationProp<RootStackParamList>;
  route: RouteProp<RootStackParamList, keyof RootStackParamList>;
}
```

## 📤 Respostas

### **Response Interface**
```typescript
interface Response {
  id: number;
  orderServiceId: number;
  quizId: number;
  observacao: string;
  reprovacao: boolean;
  response: string;
  createdAt: string;
  updatedAt: string;
  imagens: Array<{
    id: number;
    uri: string;
    mimeType: string;
    fileSize: number;
  }>;
}
```

### **QuizResponseRequest**
```typescript
interface QuizResponseRequest {
  OrderServiceId: number;
  QuizId: number;
  Observacao: string;
  Reprovacao: boolean;
  Response: string;
  ImagensBase64?: ImageBase64Data[];
}
```

### **QuizResponseFormData**
```typescript
interface QuizResponseFormData {
  OrderServiceId: number;
  QuizId: number;
  Observacao: string;
  Reprovacao: boolean;
  Response: string;
  Arquivos: File[];
}
```

## 🔄 Sincronização

### **SyncOperation**
```typescript
interface SyncOperation {
  id: number;
  type: 'create' | 'update' | 'delete';
  tableName: string;
  recordId: number;
  data: any;
  createdAt: string;
  retryCount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}
```

### **SyncResult**
```typescript
interface SyncResult {
  success: boolean;
  syncedCount: number;
  errorCount: number;
  errors: Array<{
    itemId: number;
    error: string;
  }>;
  duration: number;
}
```

### **DownloadedOSData**
```typescript
interface DownloadedOSData {
  orderService: OrdemDeServico;
  formularioQuestions: QuizApiResponse;
  procedimentoQuestions: QuizImageItem[];
  comissionamentoQuestions: QuizImageItem[];
  savedResponses: Response[];
  comissionamentoResponses: { [key: number]: string };
  images: Record<string, string>;
  downloadedAt: string;
  fileSize: number;
}
```

## 💾 Cache

### **CacheItem**
```typescript
interface CacheItem {
  key: string;
  value: any;
  expiresAt?: string;
  createdAt: string;
  accessedAt: string;
  accessCount: number;
}
```

### **OfflineFormData**
```typescript
interface OfflineFormData {
  id: number;
  orderServiceId: number;
  formType: string;
  data: any;
  createdAt: string;
  updatedAt: string;
  synced: boolean;
}
```

### **OfflineImage**
```typescript
interface OfflineImage {
  id: number;
  responseId: number;
  imageUri: string;
  imageBase64?: string;
  mimeType: string;
  fileSize: number;
  width?: number;
  height?: number;
  compressed: boolean;
  createdAt: string;
  synced: boolean;
}
```

## 🎯 Validação

### **ValidationRule**
```typescript
interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean;
}
```

### **ValidationResult**
```typescript
interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}
```

### **FormValidationState**
```typescript
interface FormValidationState {
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
  isValid: boolean;
  isDirty: boolean;
  isSubmitting: boolean;
}
```

## 🔧 Configuração

### **AppConfig**
```typescript
interface AppConfig {
  api: {
    baseURL: string;
    timeout: number;
    retries: number;
  };
  offline: {
    maxStorageSize: number;
    syncInterval: number;
    retryAttempts: number;
  };
  images: {
    maxSize: number;
    quality: number;
    formats: string[];
  };
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error';
    enableConsole: boolean;
    enableRemote: boolean;
  };
}
```

### **EnvironmentConfig**
```typescript
interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  API_BASE_URL: string;
  API_TIMEOUT: number;
  LOG_LEVEL: string;
  ENABLE_LOGGING: boolean;
}
```

## 📱 Plataforma

### **PlatformInfo**
```typescript
interface PlatformInfo {
  isMobile: boolean;
  isWeb: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  os: string;
  version: string;
  screenSize: {
    width: number;
    height: number;
  };
}
```

### **ResponsiveConfig**
```typescript
interface ResponsiveConfig {
  breakpoints: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  fontSizes: {
    small: number;
    medium: number;
    large: number;
  };
  spacing: {
    small: number;
    medium: number;
    large: number;
  };
}
```

## 🚨 Erros

### **ApiError**
```typescript
interface ApiError {
  code: string;
  message: string;
  details?: any;
  statusCode: number;
  timestamp: string;
}
```

### **ValidationError**
```typescript
interface ValidationError {
  field: string;
  message: string;
  value: any;
  rule: string;
}
```

### **NetworkError**
```typescript
interface NetworkError {
  type: 'timeout' | 'network' | 'server' | 'unknown';
  message: string;
  statusCode?: number;
  retryable: boolean;
}
```

## 📊 Métricas

### **PerformanceMetrics**
```typescript
interface PerformanceMetrics {
  apiCalls: {
    total: number;
    successful: number;
    failed: number;
    averageResponseTime: number;
  };
  cache: {
    hitRate: number;
    missRate: number;
    size: number;
  };
  sync: {
    lastSync: string;
    pendingItems: number;
    errorRate: number;
  };
}
```

### **UsageMetrics**
```typescript
interface UsageMetrics {
  user: {
    id: number;
    sessionDuration: number;
    actionsPerformed: number;
    lastActive: string;
  };
  app: {
    version: string;
    buildNumber: string;
    installDate: string;
    lastUpdate: string;
  };
  device: {
    platform: string;
    version: string;
    model: string;
    memory: number;
  };
}
```

## 🔮 Exemplos de Uso

### **Criando uma Resposta:**
```typescript
const createResponse = (orderServiceId: number, quizId: number): QuizResponseRequest => {
  return {
    OrderServiceId: orderServiceId,
    QuizId: quizId,
    Observacao: 'Observação da resposta',
    Reprovacao: false,
    Response: 'OK',
    ImagensBase64: [
      {
        id: 'img_123',
        fileName: 'photo.jpg',
        base64: 'data:image/jpeg;base64,/9j/4AAQ...',
        mimeType: 'image/jpeg',
        size: 245760,
        width: 1920,
        height: 1080,
        compressed: true
      }
    ]
  };
};
```

### **Validando Dados:**
```typescript
const validateFormData = (data: FormData): ValidationResult => {
  const errors: string[] = [];
  
  if (!data.text || data.text.trim() === '') {
    errors.push('Texto é obrigatório');
  }
  
  if (data.text && data.text.length > 1000) {
    errors.push('Texto deve ter no máximo 1000 caracteres');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
```

### **Configurando Cache:**
```typescript
const cacheConfig: CacheItem = {
  key: 'form_data_123',
  value: {
    formData: { 1: 'OK', 2: 'N/OK' },
    images: ['img1.jpg', 'img2.jpg']
  },
  expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hora
  createdAt: new Date().toISOString(),
  accessedAt: new Date().toISOString(),
  accessCount: 1
};
```

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

// Tipos base da aplicação

// Tipos de resposta da API
export interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

// Tipos de erro
export interface AppError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

// Tipos de estado de carregamento
export interface LoadingState {
  isLoading: boolean;
  error: AppError | null;
  lastUpdated?: string;
}

// Tipos de formulário genérico
export interface FormField<T = any> {
  value: T;
  error?: string;
  touched: boolean;
  required: boolean;
}

export interface FormState<T = Record<string, any>> {
  fields: Record<keyof T, FormField>;
  isValid: boolean;
  isSubmitting: boolean;
  isDirty: boolean;
}

// Tipos de imagem
export interface ImageData {
  uri: string;
  base64?: string;
  size: number;
  type: string;
  name: string;
  uploadedAt: string;
}

// Tipos de validação
export interface ValidationRule<T = any> {
  (value: T): boolean;
}

export interface ValidationRules<T = Record<string, any>> {
  [K in keyof T]?: ValidationRule<T[K]>;
}

// Tipos de cache
export interface CacheItem<T = any> {
  data: T;
  timestamp: number;
  ttl: number;
  key: string;
}

// Tipos de sincronização
export interface SyncItem {
  id: string;
  type: string;
  data: any;
  timestamp: number;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
}

// Tipos de navegação
export interface NavigationParams {
  [key: string]: any;
}

// Tipos de contexto
export interface ContextState {
  isLoading: boolean;
  error: AppError | null;
  data: any;
}

// Tipos de hook genérico
export interface UseHookResult<T = any> {
  data: T | null;
  loading: boolean;
  error: AppError | null;
  refetch: () => Promise<void>;
}

// Tipos de componente
export interface BaseComponentProps {
  testID?: string;
  style?: any;
  children?: React.ReactNode;
}

// Tipos de evento
export interface BaseEvent {
  type: string;
  timestamp: number;
  data: any;
}

// Tipos de configuração
export interface AppConfig {
  apiUrl: string;
  timeout: number;
  retryAttempts: number;
  enableLogging: boolean;
  enableOfflineMode: boolean;
}

export default {};

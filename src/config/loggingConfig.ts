// Configuração centralizada para sistema de logging
export interface LoggingConfig {
  // Logs gerais do sistema
  general: boolean;
  
  // Logs específicos por módulo
  offline: {
    database: boolean;
    images: boolean;
    sync: boolean;
    hook: boolean;
    responses: boolean; // Nova categoria para respostas offline
  };
  
  // Logs de autenticação/token
  auth: {
    token: boolean;
    login: boolean;
    permissions: boolean;
    session: boolean; // Nova categoria para sessões
  };
  
  // Logs de API
  api: {
    requests: boolean;
    responses: boolean;
    errors: boolean;
  };
  
  // Logs de navegação
  navigation: boolean;
  
  // Logs de formulários
  forms: boolean;
  
  // Logs de imagens
  images: boolean;
  
  // Logs de sincronização
  sync: boolean;
  
  // Timestamp em todos os logs
  showTimestamp: boolean;
  
  // Emojis nos logs
  showEmojis: boolean;
  
  // Nível de detalhe dos objetos
  objectDetailLevel: 'minimal' | 'normal' | 'detailed';
}

// Configuração padrão
export const DEFAULT_LOGGING_CONFIG: LoggingConfig = {
  general: true,
  offline: {
    database: true,
    images: true,
    sync: true,
    hook: true,
    responses: true, // Ativado por padrão
  },
  auth: {
    token: false, // Desativado por padrão
    login: true,
    permissions: true,
    session: true, // Ativado por padrão
  },
  api: {
    requests: true,
    responses: false, // Desativado por padrão
    errors: true,
  },
  navigation: false, // Desativado por padrão
  forms: true,
  images: true,
  sync: true,
  showTimestamp: true,
  showEmojis: true,
  objectDetailLevel: 'normal'
};

// Configuração para desenvolvimento
export const DEV_LOGGING_CONFIG: LoggingConfig = {
  ...DEFAULT_LOGGING_CONFIG,
  auth: {
    token: true, // Ativado em desenvolvimento
    login: true,
    permissions: true,
    session: true, // Ativado em desenvolvimento
  },
  api: {
    requests: true,
    responses: true, // Ativado em desenvolvimento
    errors: true,
  },
  navigation: true, // Ativado em desenvolvimento
  objectDetailLevel: 'detailed'
};

// Configuração para produção
export const PROD_LOGGING_CONFIG: LoggingConfig = {
  ...DEFAULT_LOGGING_CONFIG,
  general: false,
  offline: {
    database: false,
    images: false,
    sync: false,
    hook: false,
  },
  auth: {
    token: false,
    login: false,
    permissions: false,
    session: false, // Desativado em produção
  },
  api: {
    requests: false,
    responses: false,
    errors: true, // Apenas erros em produção
  },
  navigation: false,
  forms: false,
  images: false,
  sync: false,
  showTimestamp: false,
  showEmojis: false,
  objectDetailLevel: 'minimal'
};

// Configuração para testes
export const TEST_LOGGING_CONFIG: LoggingConfig = {
  ...DEFAULT_LOGGING_CONFIG,
  auth: {
    token: false, // Desativado para testes
    login: false,
    permissions: false,
    session: false, // Desativado para testes
  },
  api: {
    requests: false,
    responses: false,
    errors: true,
  },
  objectDetailLevel: 'minimal'
};

// Classe para gerenciar configurações de logging
export class LoggingManager {
  private static instance: LoggingManager;
  private config: LoggingConfig;

  private constructor() {
    // Detectar ambiente automaticamente
    const isDev = __DEV__;
    const isTest = process.env.NODE_ENV === 'test';
    
    if (isTest) {
      this.config = { ...TEST_LOGGING_CONFIG };
    } else if (isDev) {
      this.config = { ...DEV_LOGGING_CONFIG };
    } else {
      this.config = { ...PROD_LOGGING_CONFIG };
    }
  }

  static getInstance(): LoggingManager {
    if (!LoggingManager.instance) {
      LoggingManager.instance = new LoggingManager();
    }
    return LoggingManager.instance;
  }

  // Obter configuração atual
  getConfig(): LoggingConfig {
    return { ...this.config };
  }

  // Atualizar configuração
  updateConfig(newConfig: Partial<LoggingConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Verificar se um tipo de log está ativo
  isEnabled(category: keyof LoggingConfig): boolean {
    if (typeof this.config[category] === 'boolean') {
      return this.config[category] as boolean;
    }
    return false;
  }

  // Verificar se um subcategoria está ativa
  isSubCategoryEnabled(category: keyof LoggingConfig, subCategory: string): boolean {
    const categoryConfig = this.config[category];
    if (typeof categoryConfig === 'object' && categoryConfig !== null) {
      return (categoryConfig as any)[subCategory] === true;
    }
    return false;
  }

  // Ativar/desativar categoria específica
  toggleCategory(category: keyof LoggingConfig, enabled?: boolean): void {
    if (typeof this.config[category] === 'boolean') {
      (this.config as any)[category] = enabled !== undefined ? enabled : !(this.config[category] as boolean);
    }
  }

  // Ativar/desativar subcategoria específica
  toggleSubCategory(category: keyof LoggingConfig, subCategory: string, enabled?: boolean): void {
    const categoryConfig = this.config[category];
    if (typeof categoryConfig === 'object' && categoryConfig !== null) {
      const subConfig = categoryConfig as any;
      subConfig[subCategory] = enabled !== undefined ? enabled : !subConfig[subCategory];
    }
  }

  // Resetar para configuração padrão
  resetToDefault(): void {
    const isDev = __DEV__;
    const isTest = process.env.NODE_ENV === 'test';
    
    if (isTest) {
      this.config = { ...TEST_LOGGING_CONFIG };
    } else if (isDev) {
      this.config = { ...DEV_LOGGING_CONFIG };
    } else {
      this.config = { ...PROD_LOGGING_CONFIG };
    }
  }

  // Obter configuração para ambiente específico
  setEnvironment(env: 'dev' | 'prod' | 'test'): void {
    switch (env) {
      case 'dev':
        this.config = { ...DEV_LOGGING_CONFIG };
        break;
      case 'prod':
        this.config = { ...PROD_LOGGING_CONFIG };
        break;
      case 'test':
        this.config = { ...TEST_LOGGING_CONFIG };
        break;
    }
  }

  // Verificar se deve mostrar timestamp
  shouldShowTimestamp(): boolean {
    return this.config.showTimestamp;
  }

  // Verificar se deve mostrar emojis
  shouldShowEmojis(): boolean {
    return this.config.showEmojis;
  }

  // Obter nível de detalhe dos objetos
  getObjectDetailLevel(): 'minimal' | 'normal' | 'detailed' {
    return this.config.objectDetailLevel;
  }
}

// Instância global
export const loggingManager = LoggingManager.getInstance();

// Funções utilitárias para verificar se logs estão ativos
export const shouldLog = (category: keyof LoggingConfig): boolean => {
  return loggingManager.isEnabled(category);
};

export const shouldLogSubCategory = (category: keyof LoggingConfig, subCategory: string): boolean => {
  return loggingManager.isSubCategoryEnabled(category, subCategory);
};

// Função para formatar objetos baseado no nível de detalhe
export const formatObjectForLog = (obj: any, level: 'minimal' | 'normal' | 'detailed' = 'normal'): any => {
  if (!obj) return obj;
  
  switch (level) {
    case 'minimal':
      if (typeof obj === 'object') {
        const keys = Object.keys(obj);
        if (keys.length > 3) {
          return { ...obj, _truncated: `... e mais ${keys.length - 3} propriedades` };
        }
      }
      return obj;
    
    case 'detailed':
      return obj;
    
    case 'normal':
    default:
      if (typeof obj === 'object') {
        const keys = Object.keys(obj);
        if (keys.length > 10) {
          return { ...obj, _truncated: `... e mais ${keys.length - 10} propriedades` };
        }
      }
      return obj;
  }
};

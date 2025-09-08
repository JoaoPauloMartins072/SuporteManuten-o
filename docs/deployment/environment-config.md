# 🌍 Configuração de Ambientes

## 📋 Visão Geral

Este documento descreve como configurar diferentes ambientes (desenvolvimento, teste, produção) para o projeto AllTec Mobile.

## 🏗️ Estrutura de Ambientes

### **Ambientes Disponíveis:**
- **Development**: Desenvolvimento local
- **Staging**: Teste e validação
- **Production**: Produção

### **Arquivos de Configuração:**
```
.env.development    # Configurações de desenvolvimento
.env.staging        # Configurações de staging
.env.production     # Configurações de produção
.env.local          # Configurações locais (não versionado)
```

## 🔧 Configuração de Desenvolvimento

### **Arquivo .env.development**
```bash
# API Configuration
API_BASE_URL=http://localhost:3000/api
API_TIMEOUT=30000
API_RETRIES=3

# Authentication
JWT_SECRET=dev-jwt-secret
REFRESH_TOKEN_SECRET=dev-refresh-token-secret
TOKEN_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Database
DATABASE_NAME=alltec_mobile_dev.db
DATABASE_VERSION=1

# Offline Configuration
OFFLINE_MAX_STORAGE_SIZE=50MB
OFFLINE_SYNC_INTERVAL=10000
OFFLINE_RETRY_ATTEMPTS=3

# Images
IMAGE_MAX_SIZE=5MB
IMAGE_QUALITY=0.8
IMAGE_COMPRESSION=true

# Logging
LOG_LEVEL=debug
ENABLE_CONSOLE_LOGS=true
ENABLE_REMOTE_LOGS=false

# Platform
PLATFORM=development
ENABLE_DEBUG_MODE=true
ENABLE_HOT_RELOAD=true
ENABLE_FAST_REFRESH=true

# Development Tools
ENABLE_REACT_QUERY_DEVTOOLS=true
ENABLE_REDUX_DEVTOOLS=true
ENABLE_FLIPPER=true
```

### **Configuração de Desenvolvimento**
```typescript
// src/config/development.ts
export const DEVELOPMENT_CONFIG = {
  api: {
    baseURL: 'http://localhost:3000/api',
    timeout: 30000,
    retries: 3,
    retryDelay: 1000
  },
  offline: {
    maxStorageSize: 50 * 1024 * 1024, // 50MB
    syncInterval: 10000, // 10 segundos
    retryAttempts: 3
  },
  images: {
    maxSize: 5 * 1024 * 1024, // 5MB
    quality: 0.8,
    compression: true
  },
  logging: {
    level: 'debug',
    enableConsole: true,
    enableRemote: false
  },
  debug: {
    enableHotReload: true,
    enableFastRefresh: true,
    enableReactQueryDevtools: true,
    enableReduxDevtools: true,
    enableFlipper: true
  }
};
```

## 🧪 Configuração de Staging

### **Arquivo .env.staging**
```bash
# API Configuration
API_BASE_URL=https://staging-api.alltec.com.br/api
API_TIMEOUT=30000
API_RETRIES=3

# Authentication
JWT_SECRET=staging-jwt-secret
REFRESH_TOKEN_SECRET=staging-refresh-token-secret
TOKEN_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Database
DATABASE_NAME=alltec_mobile_staging.db
DATABASE_VERSION=1

# Offline Configuration
OFFLINE_MAX_STORAGE_SIZE=100MB
OFFLINE_SYNC_INTERVAL=30000
OFFLINE_RETRY_ATTEMPTS=3

# Images
IMAGE_MAX_SIZE=8MB
IMAGE_QUALITY=0.7
IMAGE_COMPRESSION=true

# Logging
LOG_LEVEL=info
ENABLE_CONSOLE_LOGS=true
ENABLE_REMOTE_LOGS=true
LOG_REMOTE_ENDPOINT=https://staging-logs.alltec.com.br/api/logs

# Platform
PLATFORM=staging
ENABLE_DEBUG_MODE=false
ENABLE_HOT_RELOAD=false
ENABLE_FAST_REFRESH=false

# Staging Tools
ENABLE_ANALYTICS=true
ENABLE_CRASH_REPORTING=true
ENABLE_PERFORMANCE_MONITORING=true
```

### **Configuração de Staging**
```typescript
// src/config/staging.ts
export const STAGING_CONFIG = {
  api: {
    baseURL: 'https://staging-api.alltec.com.br/api',
    timeout: 30000,
    retries: 3,
    retryDelay: 2000
  },
  offline: {
    maxStorageSize: 100 * 1024 * 1024, // 100MB
    syncInterval: 30000, // 30 segundos
    retryAttempts: 3
  },
  images: {
    maxSize: 8 * 1024 * 1024, // 8MB
    quality: 0.7,
    compression: true
  },
  logging: {
    level: 'info',
    enableConsole: true,
    enableRemote: true,
    remoteEndpoint: 'https://staging-logs.alltec.com.br/api/logs'
  },
  monitoring: {
    enableAnalytics: true,
    enableCrashReporting: true,
    enablePerformanceMonitoring: true
  }
};
```

## 🚀 Configuração de Produção

### **Arquivo .env.production**
```bash
# API Configuration
API_BASE_URL=https://api.alltec.com.br/api
API_TIMEOUT=30000
API_RETRIES=5

# Authentication
JWT_SECRET=production-jwt-secret
REFRESH_TOKEN_SECRET=production-refresh-token-secret
TOKEN_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Database
DATABASE_NAME=alltec_mobile_prod.db
DATABASE_VERSION=1

# Offline Configuration
OFFLINE_MAX_STORAGE_SIZE=200MB
OFFLINE_SYNC_INTERVAL=60000
OFFLINE_RETRY_ATTEMPTS=5

# Images
IMAGE_MAX_SIZE=10MB
IMAGE_QUALITY=0.6
IMAGE_COMPRESSION=true

# Logging
LOG_LEVEL=error
ENABLE_CONSOLE_LOGS=false
ENABLE_REMOTE_LOGS=true
LOG_REMOTE_ENDPOINT=https://logs.alltec.com.br/api/logs

# Platform
PLATFORM=production
ENABLE_DEBUG_MODE=false
ENABLE_HOT_RELOAD=false
ENABLE_FAST_REFRESH=false

# Production Tools
ENABLE_ANALYTICS=true
ENABLE_CRASH_REPORTING=true
ENABLE_PERFORMANCE_MONITORING=true
ENABLE_A/B_TESTING=true
```

### **Configuração de Produção**
```typescript
// src/config/production.ts
export const PRODUCTION_CONFIG = {
  api: {
    baseURL: 'https://api.alltec.com.br/api',
    timeout: 30000,
    retries: 5,
    retryDelay: 3000
  },
  offline: {
    maxStorageSize: 200 * 1024 * 1024, // 200MB
    syncInterval: 60000, // 60 segundos
    retryAttempts: 5
  },
  images: {
    maxSize: 10 * 1024 * 1024, // 10MB
    quality: 0.6,
    compression: true
  },
  logging: {
    level: 'error',
    enableConsole: false,
    enableRemote: true,
    remoteEndpoint: 'https://logs.alltec.com.br/api/logs'
  },
  monitoring: {
    enableAnalytics: true,
    enableCrashReporting: true,
    enablePerformanceMonitoring: true,
    enableABTesting: true
  }
};
```

## 🔄 Gerenciamento de Configurações

### **Config Manager**
```typescript
// src/config/configManager.ts
export class ConfigManager {
  private static instance: ConfigManager;
  private config: AppConfig;

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): AppConfig {
    const environment = process.env.NODE_ENV || 'development';
    
    switch (environment) {
      case 'development':
        return DEVELOPMENT_CONFIG;
      case 'staging':
        return STAGING_CONFIG;
      case 'production':
        return PRODUCTION_CONFIG;
      default:
        return DEVELOPMENT_CONFIG;
    }
  }

  getConfig(): AppConfig {
    return this.config;
  }

  getApiConfig(): ApiConfig {
    return this.config.api;
  }

  getOfflineConfig(): OfflineConfig {
    return this.config.offline;
  }

  getImageConfig(): ImageConfig {
    return this.config.images;
  }

  getLoggingConfig(): LoggingConfig {
    return this.config.logging;
  }
}
```

### **Environment Detection**
```typescript
// src/utils/environment.ts
export const getEnvironment = (): Environment => {
  const env = process.env.NODE_ENV || 'development';
  
  switch (env) {
    case 'development':
      return 'development';
    case 'staging':
      return 'staging';
    case 'production':
      return 'production';
    default:
      return 'development';
  }
};

export const isDevelopment = (): boolean => {
  return getEnvironment() === 'development';
};

export const isStaging = (): boolean => {
  return getEnvironment() === 'staging';
};

export const isProduction = (): boolean => {
  return getEnvironment() === 'production';
};
```

## 🔐 Configuração de Segurança

### **Secrets Management**
```typescript
// src/config/secrets.ts
export class SecretsManager {
  private static instance: SecretsManager;
  private secrets: Record<string, string> = {};

  static getInstance(): SecretsManager {
    if (!SecretsManager.instance) {
      SecretsManager.instance = new SecretsManager();
    }
    return SecretsManager.instance;
  }

  async loadSecrets(): Promise<void> {
    // Carregar secrets do ambiente
    this.secrets = {
      jwtSecret: process.env.JWT_SECRET || '',
      refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || '',
      apiKey: process.env.API_KEY || '',
      encryptionKey: process.env.ENCRYPTION_KEY || ''
    };
  }

  getSecret(key: string): string {
    const secret = this.secrets[key];
    if (!secret) {
      throw new Error(`Secret ${key} not found`);
    }
    return secret;
  }
}
```

### **Environment Variables Validation**
```typescript
// src/config/validation.ts
export const validateEnvironmentVariables = (): void => {
  const requiredVars = [
    'API_BASE_URL',
    'JWT_SECRET',
    'REFRESH_TOKEN_SECRET'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
};
```

## 📊 Configuração de Monitoramento

### **Analytics Configuration**
```typescript
// src/config/analytics.ts
export const getAnalyticsConfig = (): AnalyticsConfig => {
  const environment = getEnvironment();
  
  const configs = {
    development: {
      enabled: false,
      debugMode: true,
      trackingId: 'dev-tracking-id'
    },
    staging: {
      enabled: true,
      debugMode: true,
      trackingId: 'staging-tracking-id'
    },
    production: {
      enabled: true,
      debugMode: false,
      trackingId: 'prod-tracking-id'
    }
  };

  return configs[environment];
};
```

### **Crash Reporting Configuration**
```typescript
// src/config/crashReporting.ts
export const getCrashReportingConfig = (): CrashReportingConfig => {
  const environment = getEnvironment();
  
  const configs = {
    development: {
      enabled: false,
      dsn: '',
      environment: 'development'
    },
    staging: {
      enabled: true,
      dsn: 'https://staging-dsn@sentry.io/project-id',
      environment: 'staging'
    },
    production: {
      enabled: true,
      dsn: 'https://prod-dsn@sentry.io/project-id',
      environment: 'production'
    }
  };

  return configs[environment];
};
```

## 🚀 Scripts de Deploy

### **Deploy Scripts**
```json
{
  "scripts": {
    "deploy:staging": "NODE_ENV=staging expo build:android && expo build:ios",
    "deploy:production": "NODE_ENV=production expo build:android && expo build:ios",
    "deploy:web:staging": "NODE_ENV=staging expo build:web",
    "deploy:web:production": "NODE_ENV=production expo build:web",
    "test:staging": "NODE_ENV=staging jest",
    "test:production": "NODE_ENV=production jest"
  }
}
```

### **Build Configuration**
```javascript
// app.config.js
const getAppConfig = () => {
  const environment = process.env.NODE_ENV || 'development';
  
  const baseConfig = {
    expo: {
      name: 'AllTec Mobile',
      slug: 'alltec-mobile',
      version: '1.0.0',
      orientation: 'portrait',
      icon: './assets/icon.png',
      splash: {
        image: './assets/splash.png',
        resizeMode: 'contain',
        backgroundColor: '#ffffff'
      },
      platforms: ['ios', 'android', 'web']
    }
  };

  const environmentConfigs = {
    development: {
      expo: {
        ...baseConfig.expo,
        extra: {
          apiUrl: 'http://localhost:3000/api',
          environment: 'development'
        }
      }
    },
    staging: {
      expo: {
        ...baseConfig.expo,
        extra: {
          apiUrl: 'https://staging-api.alltec.com.br/api',
          environment: 'staging'
        }
      }
    },
    production: {
      expo: {
        ...baseConfig.expo,
        extra: {
          apiUrl: 'https://api.alltec.com.br/api',
          environment: 'production'
        }
      }
    }
  };

  return environmentConfigs[environment];
};

export default getAppConfig();
```

## 🔧 Configuração de CI/CD

### **GitHub Actions**
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, staging]

jobs:
  deploy-staging:
    if: github.ref == 'refs/heads/staging'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm run test:staging
      - run: npm run deploy:staging
        env:
          NODE_ENV: staging
          API_BASE_URL: ${{ secrets.STAGING_API_URL }}
          JWT_SECRET: ${{ secrets.STAGING_JWT_SECRET }}

  deploy-production:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm run test:production
      - run: npm run deploy:production
        env:
          NODE_ENV: production
          API_BASE_URL: ${{ secrets.PROD_API_URL }}
          JWT_SECRET: ${{ secrets.PROD_JWT_SECRET }}
```

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **1. Variáveis de ambiente não carregadas**
```bash
# Verificar se o arquivo .env existe
ls -la .env*

# Verificar se as variáveis estão definidas
echo $API_BASE_URL

# Recarregar variáveis
source .env
```

#### **2. Configuração incorreta para ambiente**
```typescript
// Verificar configuração atual
const config = ConfigManager.getInstance().getConfig();
console.log('Current config:', config);

// Verificar ambiente
console.log('Environment:', process.env.NODE_ENV);
```

#### **3. Secrets não encontrados**
```typescript
// Verificar se os secrets foram carregados
const secrets = SecretsManager.getInstance();
await secrets.loadSecrets();
console.log('Secrets loaded:', Object.keys(secrets.secrets));
```

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

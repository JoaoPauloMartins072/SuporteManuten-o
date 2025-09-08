# 🚀 Configuração do Ambiente

## 📋 Visão Geral

Este documento descreve como configurar o ambiente de desenvolvimento e produção para o projeto AllTec Mobile.

## 🔧 Pré-requisitos

### **Software Necessário:**
- **Node.js**: v16.0.0 ou superior
- **npm**: v8.0.0 ou superior
- **React Native CLI**: v0.72.0 ou superior
- **Expo CLI**: v6.0.0 ou superior
- **Git**: v2.30.0 ou superior

### **Para Desenvolvimento Mobile:**
- **Android Studio**: Para desenvolvimento Android
- **Xcode**: Para desenvolvimento iOS (apenas macOS)
- **Java Development Kit (JDK)**: v11 ou superior

### **Para Desenvolvimento Web:**
- **Chrome**: v90.0 ou superior
- **Firefox**: v88.0 ou superior
- **Safari**: v14.0 ou superior

## 📦 Instalação

### **1. Clonar o Repositório**
```bash
git clone https://github.com/your-org/alltec-mobile.git
cd alltec-mobile
```

### **2. Instalar Dependências**
```bash
npm install
```

### **3. Configurar Variáveis de Ambiente**
```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar variáveis de ambiente
nano .env
```

### **4. Configurar Banco de Dados**
```bash
# Inicializar banco SQLite
npx expo install expo-sqlite
```

## 🌍 Variáveis de Ambiente

### **Arquivo .env**
```bash
# API Configuration
API_BASE_URL=https://alltec-api.ibasolutions.com.br/alltec/api
API_TIMEOUT=30000
API_RETRIES=3

# Authentication
JWT_SECRET=your-jwt-secret
REFRESH_TOKEN_SECRET=your-refresh-token-secret
TOKEN_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Database
DATABASE_NAME=alltec_mobile.db
DATABASE_VERSION=1

# Offline Configuration
OFFLINE_MAX_STORAGE_SIZE=100MB
OFFLINE_SYNC_INTERVAL=30000
OFFLINE_RETRY_ATTEMPTS=3

# Images
IMAGE_MAX_SIZE=10MB
IMAGE_QUALITY=0.8
IMAGE_COMPRESSION=true

# Logging
LOG_LEVEL=debug
ENABLE_CONSOLE_LOGS=true
ENABLE_REMOTE_LOGS=false

# Platform
PLATFORM=development
ENABLE_DEBUG_MODE=true
```

### **Arquivo .env.production**
```bash
# API Configuration
API_BASE_URL=https://alltec-api.ibasolutions.com.br/alltec/api
API_TIMEOUT=30000
API_RETRIES=3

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
IMAGE_MAX_SIZE=5MB
IMAGE_QUALITY=0.7
IMAGE_COMPRESSION=true

# Logging
LOG_LEVEL=error
ENABLE_CONSOLE_LOGS=false
ENABLE_REMOTE_LOGS=true

# Platform
PLATFORM=production
ENABLE_DEBUG_MODE=false
```

## 📱 Configuração Mobile

### **Android**

#### **1. Configurar Android Studio**
```bash
# Instalar Android Studio
# Configurar SDK Android
# Configurar emulador Android
```

#### **2. Configurar Variáveis de Ambiente**
```bash
# Adicionar ao ~/.bashrc ou ~/.zshrc
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

#### **3. Configurar Gradle**
```gradle
// android/app/build.gradle
android {
    compileSdkVersion 33
    defaultConfig {
        applicationId "com.alltec.mobile"
        minSdkVersion 21
        targetSdkVersion 33
        versionCode 1
        versionName "1.0.0"
    }
}
```

### **iOS**

#### **1. Configurar Xcode**
```bash
# Instalar Xcode
# Configurar simulador iOS
# Configurar certificados de desenvolvimento
```

#### **2. Configurar Info.plist**
```xml
<!-- ios/AllTecMobile/Info.plist -->
<key>NSCameraUsageDescription</key>
<string>Este app precisa acessar a câmera para tirar fotos dos equipamentos</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>Este app precisa acessar a galeria para selecionar imagens</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>Este app precisa acessar a localização para registrar a posição do serviço</string>
```

## 🌐 Configuração Web

### **1. Configurar React Native Web**
```bash
# Instalar dependências web
npm install react-native-web react-dom
```

### **2. Configurar Webpack**
```javascript
// webpack.config.js
const path = require('path');

module.exports = {
  entry: './index.web.js',
  module: {
    rules: [
      {
        test: /\.(js|jsx|ts|tsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript'],
          },
        },
      },
    ],
  },
  resolve: {
    extensions: ['.web.js', '.js', '.web.ts', '.ts', '.web.tsx', '.tsx'],
    alias: {
      'react-native$': 'react-native-web',
    },
  },
  devServer: {
    contentBase: path.join(__dirname, 'public'),
    port: 3000,
    hot: true,
  },
};
```

### **3. Configurar HTML**
```html
<!-- public/index.html -->
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>AllTec Mobile</title>
</head>
<body>
    <div id="root"></div>
</body>
</html>
```

## 🗄️ Configuração do Banco de Dados

### **1. SQLite Configuration**
```typescript
// src/services/database/databaseService.ts
export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLiteDatabase | null = null;

  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabase(
        process.env.DATABASE_NAME || 'alltec_mobile.db',
        process.env.DATABASE_VERSION || '1.0',
        'AllTec Mobile Database',
        200000 // Tamanho máximo do banco
      );
      
      await this.createTables();
      console.log('✅ Banco de dados inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar banco:', error);
      throw error;
    }
  }
}
```

### **2. Schema Configuration**
```typescript
// src/services/database/schema.ts
export const DATABASE_SCHEMA = {
  version: 1,
  tables: [
    {
      name: 'forms',
      sql: `
        CREATE TABLE forms (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_service_id INTEGER NOT NULL,
          form_type TEXT NOT NULL,
          data TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          synced BOOLEAN DEFAULT 0
        )
      `
    },
    // ... outras tabelas
  ]
};
```

## 🔐 Configuração de Autenticação

### **1. JWT Configuration**
```typescript
// src/services/authService.ts
export class AuthService {
  private static instance: AuthService;
  private token: string | null = null;
  private refreshToken: string | null = null;

  async login(username: string, password: string): Promise<LoginResponse> {
    try {
      const response = await api.post('/auth/login', {
        username,
        password
      });

      const { token, refreshToken, user } = response.data;
      
      // Salvar tokens
      await this.saveTokens(token, refreshToken);
      
      return { token, refreshToken, user };
    } catch (error) {
      console.error('Erro no login:', error);
      throw error;
    }
  }

  private async saveTokens(token: string, refreshToken: string): Promise<void> {
    // Salvar no AsyncStorage
    await AsyncStorage.setItem('auth_token', token);
    await AsyncStorage.setItem('refresh_token', refreshToken);
    
    this.token = token;
    this.refreshToken = refreshToken;
  }
}
```

### **2. Token Refresh**
```typescript
// src/services/tokenService.ts
export class TokenService {
  private static instance: TokenService;
  private refreshPromise: Promise<string> | null = null;

  async getValidToken(): Promise<string> {
    const token = await this.getStoredToken();
    
    if (this.isTokenValid(token)) {
      return token;
    }

    // Token expirado, renovar
    return await this.refreshToken();
  }

  private async refreshToken(): Promise<string> {
    if (this.refreshPromise) {
      return await this.refreshPromise;
    }

    this.refreshPromise = this.performRefresh();
    const newToken = await this.refreshPromise;
    this.refreshPromise = null;
    
    return newToken;
  }
}
```

## 📊 Configuração de Logging

### **1. Logger Configuration**
```typescript
// src/config/loggingConfig.ts
export const LOGGING_CONFIG = {
  level: process.env.LOG_LEVEL || 'debug',
  enableConsole: process.env.ENABLE_CONSOLE_LOGS === 'true',
  enableRemote: process.env.ENABLE_REMOTE_LOGS === 'true',
  remoteEndpoint: process.env.LOG_REMOTE_ENDPOINT,
  maxLogSize: 1000,
  logRotation: true
};

export const shouldLogSubCategory = (category: string, subCategory: string): boolean => {
  const config = LOGGING_CONFIG;
  
  if (config.level === 'error') {
    return subCategory === 'error';
  }
  
  if (config.level === 'warn') {
    return ['error', 'warn'].includes(subCategory);
  }
  
  if (config.level === 'info') {
    return ['error', 'warn', 'info'].includes(subCategory);
  }
  
  return true; // debug level
};
```

### **2. Logger Implementation**
```typescript
// src/utils/logging/logger.ts
export class Logger {
  private static instance: Logger;
  private logs: LogEntry[] = [];

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  log(level: LogLevel, message: string, data?: any): void {
    if (!shouldLogSubCategory('general', level)) return;

    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      category: 'general',
      subCategory: level
    };

    this.logs.push(logEntry);

    if (LOGGING_CONFIG.enableConsole) {
      this.logToConsole(logEntry);
    }

    if (LOGGING_CONFIG.enableRemote) {
      this.logToRemote(logEntry);
    }
  }
}
```

## 🔄 Configuração de Sincronização

### **1. Sync Service Configuration**
```typescript
// src/services/syncService.ts
export class SyncService {
  private static instance: SyncService;
  private syncInterval: NodeJS.Timeout | null = null;

  async initialize(): Promise<void> {
    const interval = parseInt(process.env.OFFLINE_SYNC_INTERVAL || '30000');
    
    this.syncInterval = setInterval(() => {
      this.performSync();
    }, interval);
  }

  private async performSync(): Promise<void> {
    try {
      const pendingItems = await this.getPendingSyncItems();
      
      if (pendingItems.length > 0) {
        await this.syncItems(pendingItems);
      }
    } catch (error) {
      console.error('Erro na sincronização:', error);
    }
  }
}
```

### **2. Offline Configuration**
```typescript
// src/config/offlineConfig.ts
export const OFFLINE_CONFIG = {
  maxStorageSize: parseSize(process.env.OFFLINE_MAX_STORAGE_SIZE || '100MB'),
  syncInterval: parseInt(process.env.OFFLINE_SYNC_INTERVAL || '30000'),
  retryAttempts: parseInt(process.env.OFFLINE_RETRY_ATTEMPTS || '3'),
  retryDelay: 1000,
  batchSize: 10,
  compressionEnabled: true
};

function parseSize(sizeStr: string): number {
  const units = { KB: 1024, MB: 1024 * 1024, GB: 1024 * 1024 * 1024 };
  const match = sizeStr.match(/^(\d+)(KB|MB|GB)$/);
  
  if (match) {
    const [, size, unit] = match;
    return parseInt(size) * units[unit as keyof typeof units];
  }
  
  return 100 * 1024 * 1024; // 100MB padrão
}
```

## 🚀 Scripts de Build

### **1. Package.json Scripts**
```json
{
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "build:android": "expo build:android",
    "build:ios": "expo build:ios",
    "build:web": "expo build:web",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint . --ext .js,.jsx,.ts,.tsx",
    "lint:fix": "eslint . --ext .js,.jsx,.ts,.tsx --fix",
    "type-check": "tsc --noEmit",
    "clean": "rm -rf node_modules && npm install",
    "reset": "expo r -c"
  }
}
```

### **2. Build Configuration**
```javascript
// app.json
{
  "expo": {
    "name": "AllTec Mobile",
    "slug": "alltec-mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "platforms": ["ios", "android", "web"],
    "ios": {
      "bundleIdentifier": "com.alltec.mobile",
      "buildNumber": "1.0.0"
    },
    "android": {
      "package": "com.alltec.mobile",
      "versionCode": 1
    },
    "web": {
      "bundler": "metro"
    }
  }
}
```

## 🧪 Configuração de Testes

### **1. Jest Configuration**
```javascript
// jest.config.js
module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  testMatch: ['**/__tests__/**/*.(js|jsx|ts|tsx)', '**/*.(test|spec).(js|jsx|ts|tsx)'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/setupTests.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

### **2. Test Setup**
```typescript
// src/setupTests.ts
import 'react-native-gesture-handler/jestSetup';
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

// Mock do Expo SQLite
jest.mock('expo-sqlite', () => ({
  openDatabase: jest.fn(() => ({
    transaction: jest.fn(),
    readTransaction: jest.fn(),
    close: jest.fn()
  }))
}));

// Mock do Expo FileSystem
jest.mock('expo-file-system', () => ({
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
  makeDirectoryAsync: jest.fn()
}));
```

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **1. Erro de Dependências**
```bash
# Limpar cache e reinstalar
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

#### **2. Erro de Metro**
```bash
# Resetar Metro
npx expo start --clear
```

#### **3. Erro de Build Android**
```bash
# Limpar build Android
cd android
./gradlew clean
cd ..
npx expo run:android
```

#### **4. Erro de Build iOS**
```bash
# Limpar build iOS
cd ios
xcodebuild clean
cd ..
npx expo run:ios
```

#### **5. Erro de Banco de Dados**
```bash
# Resetar banco de dados
rm -rf *.db
npx expo start --clear
```

## 🔮 Próximos Passos

### **Desenvolvimento:**
1. **Configurar CI/CD** com GitHub Actions
2. **Configurar testes automatizados** com Detox
3. **Configurar monitoramento** com Sentry
4. **Configurar analytics** com Firebase

### **Produção:**
1. **Configurar deploy** para Google Play Store
2. **Configurar deploy** para Apple App Store
3. **Configurar deploy** para web
4. **Configurar monitoramento** de produção

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

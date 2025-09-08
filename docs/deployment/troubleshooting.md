# 🚨 Solução de Problemas

## 📋 Visão Geral

Este documento contém soluções para problemas comuns encontrados durante o desenvolvimento e uso do AllTec Mobile.

## 🔧 Problemas de Instalação

### **1. Erro: "Module not found"**

#### **Sintoma:**
```
Error: Cannot resolve module 'react-native' in '...'
```

#### **Solução:**
```bash
# Limpar cache e reinstalar
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Ou usar yarn
yarn cache clean
rm -rf node_modules yarn.lock
yarn install
```

### **2. Erro: "Metro bundler failed to start"**

#### **Sintoma:**
```
Metro bundler failed to start
```

#### **Solução:**
```bash
# Resetar Metro
npx expo start --clear

# Ou limpar cache do Expo
npx expo r -c
```

### **3. Erro: "Expo CLI not found"**

#### **Sintoma:**
```
'expo' is not recognized as an internal or external command
```

#### **Solução:**
```bash
# Instalar Expo CLI globalmente
npm install -g @expo/cli

# Ou usar npx
npx expo start
```

## 📱 Problemas Mobile

### **1. Erro: "Android SDK not found"**

#### **Sintoma:**
```
Android SDK not found. Please set ANDROID_HOME environment variable.
```

#### **Solução:**
```bash
# Configurar variáveis de ambiente
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Adicionar ao ~/.bashrc ou ~/.zshrc
echo 'export ANDROID_HOME=$HOME/Android/Sdk' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/emulator' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/tools' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.bashrc
source ~/.bashrc
```

### **2. Erro: "iOS Simulator not found"**

#### **Sintoma:**
```
iOS Simulator not found. Please install Xcode.
```

#### **Solução:**
```bash
# Instalar Xcode via App Store
# Abrir Xcode e aceitar termos
# Instalar simuladores iOS
xcode-select --install

# Configurar simulador
xcrun simctl list devices
```

### **3. Erro: "Build failed"**

#### **Sintoma:**
```
Build failed with error code 1
```

#### **Solução:**
```bash
# Android
cd android
./gradlew clean
cd ..
npx expo run:android

# iOS
cd ios
xcodebuild clean
cd ..
npx expo run:ios
```

## 🌐 Problemas Web

### **1. Erro: "Module not found: 'react-native-web'"**

#### **Sintoma:**
```
Module not found: Error: Can't resolve 'react-native-web'
```

#### **Solução:**
```bash
# Instalar dependências web
npm install react-native-web react-dom

# Configurar webpack
# Verificar webpack.config.js
```

### **2. Erro: "Webpack compilation failed"**

#### **Sintoma:**
```
Webpack compilation failed
```

#### **Solução:**
```bash
# Limpar cache do webpack
rm -rf node_modules/.cache
npm start

# Ou usar Expo
npx expo start --web
```

## 🗄️ Problemas de Banco de Dados

### **1. Erro: "Database not initialized"**

#### **Sintoma:**
```
Database not initialized. Please call initialize() first.
```

#### **Solução:**
```typescript
// Verificar se o banco foi inicializado
import { DatabaseService } from './services/database/databaseService';

const db = DatabaseService.getInstance();
await db.initialize();

// Verificar se o banco está disponível
if (!db.isInitialized()) {
  throw new Error('Database not initialized');
}
```

### **2. Erro: "SQLite error: no such table"**

#### **Sintoma:**
```
SQLite error: no such table: forms
```

#### **Solução:**
```typescript
// Verificar se as tabelas foram criadas
const db = DatabaseService.getInstance();
await db.createTables();

// Ou resetar o banco
await db.resetDatabase();
```

### **3. Erro: "Database locked"**

#### **Sintoma:**
```
SQLite error: database is locked
```

#### **Solução:**
```typescript
// Fechar conexões existentes
await db.close();

// Reabrir banco
await db.initialize();

// Ou usar transações
await db.transaction(async (tx) => {
  // Operações do banco
});
```

## 🔐 Problemas de Autenticação

### **1. Erro: "Token expired"**

#### **Sintoma:**
```
401 Unauthorized: Token expired
```

#### **Solução:**
```typescript
// Verificar se o token está expirado
const isExpired = await TokenService.isTokenExpired(token);

if (isExpired) {
  // Renovar token
  const newToken = await TokenService.refreshToken();
  await AuthService.setToken(newToken);
}

// Ou fazer logout e login novamente
await AuthService.logout();
await AuthService.login(username, password);
```

### **2. Erro: "Invalid credentials"**

#### **Sintoma:**
```
401 Unauthorized: Invalid credentials
```

#### **Solução:**
```typescript
// Verificar credenciais
const isValid = await AuthService.validateCredentials(username, password);

if (!isValid) {
  // Mostrar erro para o usuário
  showError('Credenciais inválidas');
  return;
}

// Tentar login novamente
await AuthService.login(username, password);
```

### **3. Erro: "Network error"**

#### **Sintoma:**
```
Network Error: Unable to connect to server
```

#### **Solução:**
```typescript
// Verificar conectividade
const isOnline = await ConnectivityService.isOnline();

if (!isOnline) {
  // Usar modo offline
  await OfflineService.saveData(data);
  return;
}

// Tentar novamente com retry
await ApiService.retryRequest(request, 3);
```

## 📸 Problemas de Imagens

### **1. Erro: "Image conversion failed"**

#### **Sintoma:**
```
Error: Image conversion failed
```

#### **Solução:**
```typescript
// Verificar se a URI é válida
if (!imageUri || !imageUri.startsWith('file://')) {
  throw new Error('Invalid image URI');
}

// Tentar conversão com fallback
try {
  const base64 = await ImageBase64Service.convertUriToBase64(imageUri);
} catch (error) {
  // Usar método alternativo
  const base64 = await ImageBase64Service.convertUriToBase64Web(imageUri);
}
```

### **2. Erro: "Image too large"**

#### **Sintoma:**
```
Error: Image too large
```

#### **Solução:**
```typescript
// Comprimir imagem antes de converter
const compressedUri = await ImageBase64Service.compressImage(imageUri, {
  quality: 0.8,
  maxWidth: 1920,
  maxHeight: 1080
});

const base64 = await ImageBase64Service.convertUriToBase64(compressedUri);
```

### **3. Erro: "Permission denied"**

#### **Sintoma:**
```
Permission denied: Cannot access camera
```

#### **Solução:**
```typescript
// Verificar permissões
const hasPermission = await CameraService.requestPermissions();

if (!hasPermission) {
  // Mostrar dialog de permissão
  showPermissionDialog();
  return;
}

// Usar câmera
await CameraService.openCamera();
```

## 🔄 Problemas de Sincronização

### **1. Erro: "Sync failed"**

#### **Sintoma:**
```
Sync failed: Unable to sync data
```

#### **Solução:**
```typescript
// Verificar conectividade
const isOnline = await ConnectivityService.isOnline();

if (!isOnline) {
  // Salvar para sincronização posterior
  await OfflineService.addToSyncQueue(data);
  return;
}

// Tentar sincronização com retry
await SyncService.syncWithRetry(data, 3);
```

### **2. Erro: "Data conflict"**

#### **Sintoma:**
```
Data conflict: Server data differs from local data
```

#### **Solução:**
```typescript
// Resolver conflito
const conflict = await SyncService.detectConflict(localData, serverData);

if (conflict) {
  // Usar estratégia de resolução
  const resolvedData = await SyncService.resolveConflict(conflict);
  await SyncService.syncData(resolvedData);
}
```

### **3. Erro: "Queue full"**

#### **Sintoma:**
```
Queue full: Cannot add more items to sync queue
```

#### **Solução:**
```typescript
// Limpar fila de sincronização
await SyncService.clearSyncQueue();

// Ou processar itens pendentes
await SyncService.processPendingItems();

// Adicionar novo item
await SyncService.addToSyncQueue(data);
```

## 📊 Problemas de Performance

### **1. Erro: "Memory leak"**

#### **Sintoma:**
```
Memory usage increasing over time
```

#### **Solução:**
```typescript
// Limpar cache regularmente
setInterval(() => {
  CacheService.clearExpiredItems();
}, 300000); // 5 minutos

// Limpar listeners
useEffect(() => {
  return () => {
    // Cleanup
    removeAllListeners();
  };
}, []);
```

### **2. Erro: "Slow rendering"**

#### **Sintoma:**
```
Slow rendering of large lists
```

#### **Solução:**
```typescript
// Usar FlatList com otimizações
<FlatList
  data={data}
  renderItem={renderItem}
  keyExtractor={keyExtractor}
  getItemLayout={getItemLayout}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  windowSize={10}
/>

// Ou usar VirtualizedList
<VirtualizedList
  data={data}
  renderItem={renderItem}
  getItemCount={getItemCount}
  getItem={getItem}
/>
```

### **3. Erro: "High CPU usage"**

#### **Sintoma:**
```
High CPU usage during operations
```

#### **Solução:**
```typescript
// Usar Web Workers para operações pesadas
const worker = new Worker('imageProcessor.js');
worker.postMessage({ imageData, options });
worker.onmessage = (event) => {
  const result = event.data;
  // Processar resultado
};

// Ou usar requestIdleCallback
requestIdleCallback(() => {
  // Operação pesada
  processHeavyOperation();
});
```

## 🚨 Problemas de Erro

### **1. Erro: "Unhandled promise rejection"**

#### **Sintoma:**
```
Unhandled promise rejection: Error: ...
```

#### **Solução:**
```typescript
// Adicionar handler global
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Log do erro
  Logger.error('Unhandled promise rejection', { reason, promise });
});

// Usar try-catch em todas as promises
try {
  await someAsyncOperation();
} catch (error) {
  console.error('Error:', error);
  // Tratar erro
}
```

### **2. Erro: "Red screen of death"**

#### **Sintoma:**
```
Red screen with error message
```

#### **Solução:**
```typescript
// Adicionar Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Log do erro
    Logger.error('Error boundary caught error', { error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }

    return this.props.children;
  }
}
```

### **3. Erro: "Network timeout"**

#### **Sintoma:**
```
Network timeout: Request timed out
```

#### **Solução:**
```typescript
// Configurar timeout
const api = axios.create({
  timeout: 30000, // 30 segundos
});

// Usar retry com backoff
const retryWithBackoff = async (fn, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      
      const delay = Math.pow(2, i) * 1000; // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};
```

## 🔧 Debugging

### **1. Habilitar Logs Detalhados**
```typescript
// Configurar logging
const LOG_LEVEL = 'debug';
const ENABLE_CONSOLE_LOGS = true;

// Usar logger
Logger.debug('Debug message', { data });
Logger.info('Info message', { data });
Logger.warn('Warning message', { data });
Logger.error('Error message', { data });
```

### **2. Usar React Native Debugger**
```bash
# Instalar React Native Debugger
npm install -g react-native-debugger

# Iniciar debugger
react-native-debugger
```

### **3. Usar Flipper**
```bash
# Instalar Flipper
# Baixar do site oficial
# Configurar no projeto
```

## 📞 Suporte

### **Canais de Suporte:**
- **GitHub Issues**: Para bugs e feature requests
- **Email**: suporte@alltec.com.br
- **Slack**: #alltec-mobile
- **Documentação**: docs.alltec.com.br

### **Informações para Suporte:**
- **Versão do app**: 1.0.0
- **Versão do React Native**: 0.72.0
- **Plataforma**: iOS/Android/Web
- **Logs**: Incluir logs relevantes
- **Passos para reproduzir**: Descrição detalhada

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

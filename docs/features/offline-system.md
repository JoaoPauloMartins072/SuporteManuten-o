# 🚀 Sistema Offline-First para Ordens de Serviço

## 📋 Visão Geral

Este sistema implementa uma arquitetura **offline-first** robusta para aplicações de Ordens de Serviço, permitindo que técnicos de campo trabalhem sem interrupções mesmo em áreas com conectividade limitada.

## 🏗️ Arquitetura

### **Camadas do Sistema:**

```
┌─────────────────────────────────────────────────────────────┐
│                    UI Components                            │
├─────────────────────────────────────────────────────────────┤
│                 useOfflineSystem Hook                      │
├─────────────────────────────────────────────────────────────┤
│  useLocalStore  │  useOutboxSync  │  useConnectivity      │
├─────────────────────────────────────────────────────────────┤
│              Database Service (SQLite)                     │
├─────────────────────────────────────────────────────────────┤
│              Sync Service + Algorithm                      │
└─────────────────────────────────────────────────────────────┘
```

### **Fluxo de Dados:**

1. **Cache First**: Dados são carregados primeiro do cache em memória
2. **SQLite**: Se não estiver em cache, busca do banco local
3. **Outbox**: Mudanças são enfileiradas para sincronização
4. **Sync**: Sincronização automática quando online

## 🔧 Componentes Principais

### **1. Hooks Offline**

#### **`useOfflineSystem`**
Hook principal que gerencia todo o sistema offline:
```typescript
const {
  data,
  isLoading,
  error,
  syncData,
  saveOffline,
  isOnline
} = useOfflineSystem(config);
```

#### **`useLocalStore`**
Gerencia o armazenamento local em memória:
```typescript
const {
  getData,
  setData,
  clearData,
  hasData
} = useLocalStore();
```

#### **`useOutboxSync`**
Gerencia a fila de sincronização:
```typescript
const {
  addToQueue,
  processQueue,
  getQueueStatus
} = useOutboxSync();
```

#### **`useConnectivity`**
Monitora o status de conectividade:
```typescript
const {
  isOnline,
  isConnected,
  connectionType
} = useConnectivity();
```

### **2. Serviços**

#### **`DatabaseService`**
Gerencia o banco SQLite local:
- **Tabelas**: `forms`, `responses`, `images`, `sync_queue`
- **Operações**: CRUD completo com transações
- **Índices**: Otimizados para consultas frequentes

#### **`SyncService`**
Gerencia a sincronização com o servidor:
- **Algoritmo**: Resolução de conflitos inteligente
- **Retry**: Tentativas automáticas com backoff
- **Batch**: Sincronização em lotes para eficiência

## 📊 Estrutura de Dados

### **Tabela `forms`**
```sql
CREATE TABLE forms (
  id INTEGER PRIMARY KEY,
  order_service_id INTEGER,
  form_type TEXT,
  data TEXT, -- JSON
  created_at DATETIME,
  updated_at DATETIME,
  synced BOOLEAN DEFAULT 0
);
```

### **Tabela `responses`**
```sql
CREATE TABLE responses (
  id INTEGER PRIMARY KEY,
  form_id INTEGER,
  question_id INTEGER,
  response_value TEXT,
  images TEXT, -- JSON array
  created_at DATETIME,
  synced BOOLEAN DEFAULT 0
);
```

### **Tabela `sync_queue`**
```sql
CREATE TABLE sync_queue (
  id INTEGER PRIMARY KEY,
  operation_type TEXT, -- 'create', 'update', 'delete'
  table_name TEXT,
  record_id INTEGER,
  data TEXT, -- JSON
  created_at DATETIME,
  retry_count INTEGER DEFAULT 0
);
```

## 🔄 Fluxo de Sincronização

### **1. Upload (Local → Servidor)**
```typescript
// 1. Verificar conectividade
if (!isOnline) return;

// 2. Processar fila de sincronização
const queue = await getSyncQueue();

// 3. Enviar dados em lotes
for (const batch of queue) {
  await syncBatch(batch);
}

// 4. Marcar como sincronizado
await markAsSynced(batch);
```

### **2. Download (Servidor → Local)**
```typescript
// 1. Buscar dados do servidor
const serverData = await fetchFromServer();

// 2. Resolver conflitos
const resolvedData = await resolveConflicts(serverData);

// 3. Atualizar banco local
await updateLocalDatabase(resolvedData);

// 4. Atualizar cache
await updateCache(resolvedData);
```

## 🎯 Funcionalidades

### **✅ Cache Inteligente**
- **LRU Cache**: Remove dados menos usados
- **TTL**: Time-to-live para dados temporários
- **Compressão**: Reduz uso de memória

### **✅ Sincronização Robusta**
- **Retry Logic**: Tentativas automáticas
- **Conflict Resolution**: Resolução de conflitos
- **Batch Processing**: Processamento em lotes

### **✅ Detecção de Conectividade**
- **Real-time**: Monitoramento contínuo
- **Fallback**: Modo offline automático
- **Reconnection**: Reconexão automática

### **✅ Gerenciamento de Estado**
- **Optimistic Updates**: Atualizações otimistas
- **Rollback**: Reversão em caso de erro
- **Persistence**: Persistência entre sessões

## 🚀 Como Usar

### **1. Configuração Básica**
```typescript
import { useOfflineSystem } from './hooks/useOfflineSystem';

const config = {
  orderServiceId: 123,
  syncInterval: 30000, // 30 segundos
  retryAttempts: 3,
  batchSize: 10
};

const MyComponent = () => {
  const { data, syncData, saveOffline } = useOfflineSystem(config);
  
  // Usar dados offline
  return <div>{data?.title}</div>;
};
```

### **2. Salvando Dados Offline**
```typescript
const handleSave = async (formData) => {
  try {
    // Salvar offline primeiro
    await saveOffline(formData);
    
    // Tentar sincronizar se online
    if (isOnline) {
      await syncData();
    }
  } catch (error) {
    console.error('Erro ao salvar:', error);
  }
};
```

### **3. Sincronização Manual**
```typescript
const handleSync = async () => {
  try {
    setLoading(true);
    await syncData();
    showSuccess('Dados sincronizados!');
  } catch (error) {
    showError('Erro na sincronização');
  } finally {
    setLoading(false);
  }
};
```

## 🔧 Configuração Avançada

### **Configuração de Cache**
```typescript
const cacheConfig = {
  maxSize: 100, // Máximo de itens
  ttl: 3600000, // 1 hora
  compression: true
};
```

### **Configuração de Sincronização**
```typescript
const syncConfig = {
  interval: 30000, // 30 segundos
  retryAttempts: 3,
  retryDelay: 1000, // 1 segundo
  batchSize: 10
};
```

## 📈 Monitoramento

### **Métricas Disponíveis**
- **Cache Hit Rate**: Taxa de acerto do cache
- **Sync Success Rate**: Taxa de sucesso da sincronização
- **Queue Size**: Tamanho da fila de sincronização
- **Last Sync**: Última sincronização bem-sucedida

### **Logs de Debug**
```typescript
// Habilitar logs detalhados
const debugConfig = {
  enableLogs: true,
  logLevel: 'debug',
  logToConsole: true
};
```

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **1. Dados não sincronizam**
- Verificar conectividade
- Verificar fila de sincronização
- Verificar logs de erro

#### **2. Cache não funciona**
- Verificar configuração de TTL
- Verificar tamanho máximo do cache
- Verificar compressão

#### **3. Conflitos de dados**
- Verificar algoritmo de resolução
- Verificar timestamps
- Verificar permissões

## 🔮 Roadmap

### **Próximas Funcionalidades**
- **Sync Seletivo**: Sincronizar apenas dados específicos
- **Compressão Avançada**: Compressão de imagens
- **Offline Analytics**: Métricas offline
- **Multi-Device Sync**: Sincronização entre dispositivos

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0
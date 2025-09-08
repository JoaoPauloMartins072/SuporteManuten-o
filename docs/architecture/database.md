# 🗄️ Arquitetura de Banco de Dados

## 📋 Visão Geral

Este documento descreve a arquitetura e organização do banco de dados do sistema AllTec Mobile, incluindo schema, migrações e estratégias de armazenamento.

## 🏗️ Estrutura do Banco

### **Tecnologia:**
- **SQLite**: Banco de dados local
- **expo-sqlite**: Driver para React Native
- **TypeScript**: Tipagem forte

### **Arquitetura:**
```
src/services/database/
├── databaseService.ts        # Serviço principal
├── schema.ts                 # Schema do banco
└── migrations/               # Migrações (futuro)
    ├── 001_initial.sql
    ├── 002_add_images.sql
    └── 003_add_sync.sql
```

## 📊 Schema do Banco

### **1. Tabela `forms`**
```sql
CREATE TABLE forms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_service_id INTEGER NOT NULL,
  form_type TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  synced BOOLEAN DEFAULT 0
);
```

**Propósito**: Armazenar dados de formulários
**Índices**: `order_service_id`, `form_type`, `synced`

### **2. Tabela `responses`**
```sql
CREATE TABLE responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  form_id INTEGER NOT NULL,
  question_id INTEGER NOT NULL,
  response_value TEXT,
  images TEXT, -- JSON array
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  synced BOOLEAN DEFAULT 0,
  FOREIGN KEY (form_id) REFERENCES forms(id)
);
```

**Propósito**: Armazenar respostas de perguntas
**Índices**: `form_id`, `question_id`, `synced`

### **3. Tabela `images`**
```sql
CREATE TABLE images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  response_id INTEGER NOT NULL,
  image_uri TEXT NOT NULL,
  image_base64 TEXT,
  mime_type TEXT,
  file_size INTEGER,
  width INTEGER,
  height INTEGER,
  compressed BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  synced BOOLEAN DEFAULT 0,
  FOREIGN KEY (response_id) REFERENCES responses(id)
);
```

**Propósito**: Armazenar imagens das respostas
**Índices**: `response_id`, `synced`

### **4. Tabela `sync_queue`**
```sql
CREATE TABLE sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  operation_type TEXT NOT NULL, -- 'create', 'update', 'delete'
  table_name TEXT NOT NULL,
  record_id INTEGER NOT NULL,
  data TEXT NOT NULL, -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  retry_count INTEGER DEFAULT 0,
  last_retry DATETIME,
  status TEXT DEFAULT 'pending' -- 'pending', 'processing', 'completed', 'failed'
);
```

**Propósito**: Fila de sincronização
**Índices**: `status`, `created_at`, `operation_type`

### **5. Tabela `offline_orders`**
```sql
CREATE TABLE offline_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_service_id INTEGER NOT NULL UNIQUE,
  order_data TEXT NOT NULL, -- JSON completo da OS
  downloaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
  access_count INTEGER DEFAULT 0,
  file_size INTEGER DEFAULT 0
);
```

**Propósito**: Armazenar OS baixadas para offline
**Índices**: `order_service_id`, `downloaded_at`

### **6. Tabela `cache`**
```sql
CREATE TABLE cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL, -- JSON
  expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  access_count INTEGER DEFAULT 0
);
```

**Propósito**: Cache genérico
**Índices**: `key`, `expires_at`

## 🔧 Serviço de Banco

### **DatabaseService Class**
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
    try {
      this.db = await SQLite.openDatabase('alltec_mobile.db');
      await this.createTables();
      console.log('✅ Banco de dados inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar banco:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    const tables = [
      this.createFormsTable(),
      this.createResponsesTable(),
      this.createImagesTable(),
      this.createSyncQueueTable(),
      this.createOfflineOrdersTable(),
      this.createCacheTable(),
    ];

    await Promise.all(tables);
  }
}
```

### **Operações CRUD**

#### **Forms**
```typescript
// Salvar formulário
async saveForm(orderServiceId: number, formType: string, data: any): Promise<number> {
  const query = `
    INSERT INTO forms (order_service_id, form_type, data, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  const result = await this.db.executeSql(query, [
    orderServiceId,
    formType,
    JSON.stringify(data),
    new Date().toISOString(),
    new Date().toISOString()
  ]);
  
  return result.insertId;
}

// Buscar formulário
async getForm(orderServiceId: number, formType: string): Promise<FormData | null> {
  const query = `
    SELECT * FROM forms 
    WHERE order_service_id = ? AND form_type = ?
    ORDER BY created_at DESC
    LIMIT 1
  `;
  
  const result = await this.db.executeSql(query, [orderServiceId, formType]);
  
  if (result.rows.length > 0) {
    const row = result.rows.item(0);
    return {
      id: row.id,
      orderServiceId: row.order_service_id,
      formType: row.form_type,
      data: JSON.parse(row.data),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      synced: row.synced
    };
  }
  
  return null;
}
```

#### **Responses**
```typescript
// Salvar resposta
async saveResponse(formId: number, questionId: number, responseValue: string, images: string[]): Promise<number> {
  const query = `
    INSERT INTO responses (form_id, question_id, response_value, images, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  const result = await this.db.executeSql(query, [
    formId,
    questionId,
    responseValue,
    JSON.stringify(images),
    new Date().toISOString(),
    new Date().toISOString()
  ]);
  
  return result.insertId;
}

// Buscar respostas por formulário
async getResponsesByForm(formId: number): Promise<ResponseData[]> {
  const query = `
    SELECT * FROM responses 
    WHERE form_id = ?
    ORDER BY created_at ASC
  `;
  
  const result = await this.db.executeSql(query, [formId]);
  const responses: ResponseData[] = [];
  
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    responses.push({
      id: row.id,
      formId: row.form_id,
      questionId: row.question_id,
      responseValue: row.response_value,
      images: JSON.parse(row.images || '[]'),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      synced: row.synced
    });
  }
  
  return responses;
}
```

#### **Images**
```typescript
// Salvar imagem
async saveImage(responseId: number, imageData: ImageData): Promise<number> {
  const query = `
    INSERT INTO images (response_id, image_uri, image_base64, mime_type, file_size, width, height, compressed, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  const result = await this.db.executeSql(query, [
    responseId,
    imageData.uri,
    imageData.base64,
    imageData.mimeType,
    imageData.fileSize,
    imageData.width,
    imageData.height,
    imageData.compressed ? 1 : 0,
    new Date().toISOString()
  ]);
  
  return result.insertId;
}

// Buscar imagens por resposta
async getImagesByResponse(responseId: number): Promise<ImageData[]> {
  const query = `
    SELECT * FROM images 
    WHERE response_id = ?
    ORDER BY created_at ASC
  `;
  
  const result = await this.db.executeSql(query, [responseId]);
  const images: ImageData[] = [];
  
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    images.push({
      id: row.id,
      responseId: row.response_id,
      uri: row.image_uri,
      base64: row.image_base64,
      mimeType: row.mime_type,
      fileSize: row.file_size,
      width: row.width,
      height: row.height,
      compressed: row.compressed === 1,
      createdAt: row.created_at,
      synced: row.synced
    });
  }
  
  return images;
}
```

## 🔄 Sincronização

### **Sync Queue**
```typescript
// Adicionar à fila de sincronização
async addToSyncQueue(operation: SyncOperation): Promise<void> {
  const query = `
    INSERT INTO sync_queue (operation_type, table_name, record_id, data, created_at, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  await this.db.executeSql(query, [
    operation.type,
    operation.tableName,
    operation.recordId,
    JSON.stringify(operation.data),
    new Date().toISOString(),
    'pending'
  ]);
}

// Buscar itens pendentes
async getPendingSyncItems(): Promise<SyncOperation[]> {
  const query = `
    SELECT * FROM sync_queue 
    WHERE status = 'pending'
    ORDER BY created_at ASC
  `;
  
  const result = await this.db.executeSql(query);
  const operations: SyncOperation[] = [];
  
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    operations.push({
      id: row.id,
      type: row.operation_type,
      tableName: row.table_name,
      recordId: row.record_id,
      data: JSON.parse(row.data),
      createdAt: row.created_at,
      retryCount: row.retry_count,
      status: row.status
    });
  }
  
  return operations;
}

// Marcar como sincronizado
async markAsSynced(syncId: number): Promise<void> {
  const query = `
    UPDATE sync_queue 
    SET status = 'completed', updated_at = ?
    WHERE id = ?
  `;
  
  await this.db.executeSql(query, [new Date().toISOString(), syncId]);
}
```

### **Offline Orders**
```typescript
// Salvar OS offline
async saveOfflineOrder(orderServiceId: number, orderData: any): Promise<void> {
  const query = `
    INSERT OR REPLACE INTO offline_orders (order_service_id, order_data, downloaded_at, last_accessed, access_count, file_size)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  const dataString = JSON.stringify(orderData);
  const fileSize = new Blob([dataString]).size;
  
  await this.db.executeSql(query, [
    orderServiceId,
    dataString,
    new Date().toISOString(),
    new Date().toISOString(),
    1,
    fileSize
  ]);
}

// Buscar OS offline
async getOfflineOrder(orderServiceId: number): Promise<OfflineOrderData | null> {
  const query = `
    SELECT * FROM offline_orders 
    WHERE order_service_id = ?
  `;
  
  const result = await this.db.executeSql(query, [orderServiceId]);
  
  if (result.rows.length > 0) {
    const row = result.rows.item(0);
    return {
      id: row.id,
      orderServiceId: row.order_service_id,
      orderData: JSON.parse(row.order_data),
      downloadedAt: row.downloaded_at,
      lastAccessed: row.last_accessed,
      accessCount: row.access_count,
      fileSize: row.file_size
    };
  }
  
  return null;
}
```

## 📊 Cache

### **Cache Operations**
```typescript
// Salvar no cache
async setCache(key: string, value: any, ttl?: number): Promise<void> {
  const expiresAt = ttl ? new Date(Date.now() + ttl).toISOString() : null;
  
  const query = `
    INSERT OR REPLACE INTO cache (key, value, expires_at, created_at, accessed_at, access_count)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  await this.db.executeSql(query, [
    key,
    JSON.stringify(value),
    expiresAt,
    new Date().toISOString(),
    new Date().toISOString(),
    1
  ]);
}

// Buscar do cache
async getCache(key: string): Promise<any | null> {
  const query = `
    SELECT * FROM cache 
    WHERE key = ? AND (expires_at IS NULL OR expires_at > ?)
  `;
  
  const result = await this.db.executeSql(query, [key, new Date().toISOString()]);
  
  if (result.rows.length > 0) {
    const row = result.rows.item(0);
    
    // Atualizar contador de acesso
    await this.updateCacheAccess(key);
    
    return JSON.parse(row.value);
  }
  
  return null;
}

// Limpar cache expirado
async cleanExpiredCache(): Promise<void> {
  const query = `
    DELETE FROM cache 
    WHERE expires_at IS NOT NULL AND expires_at <= ?
  `;
  
  await this.db.executeSql(query, [new Date().toISOString()]);
}
```

## 🔧 Migrações

### **Migration System**
```typescript
// Sistema de migrações
class MigrationService {
  private migrations: Migration[] = [
    new InitialMigration(),
    new AddImagesMigration(),
    new AddSyncQueueMigration(),
  ];

  async runMigrations(): Promise<void> {
    const currentVersion = await this.getCurrentVersion();
    
    for (const migration of this.migrations) {
      if (migration.version > currentVersion) {
        await migration.up();
        await this.setCurrentVersion(migration.version);
      }
    }
  }

  private async getCurrentVersion(): Promise<number> {
    // Buscar versão atual do banco
  }

  private async setCurrentVersion(version: number): Promise<void> {
    // Atualizar versão do banco
  }
}
```

### **Migration Example**
```typescript
// Exemplo de migração
class AddImagesMigration implements Migration {
  version = 2;
  name = 'AddImagesMigration';

  async up(): Promise<void> {
    const query = `
      CREATE TABLE IF NOT EXISTS images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        response_id INTEGER NOT NULL,
        image_uri TEXT NOT NULL,
        image_base64 TEXT,
        mime_type TEXT,
        file_size INTEGER,
        width INTEGER,
        height INTEGER,
        compressed BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        synced BOOLEAN DEFAULT 0,
        FOREIGN KEY (response_id) REFERENCES responses(id)
      )
    `;
    
    await DatabaseService.getInstance().executeSql(query);
  }

  async down(): Promise<void> {
    const query = 'DROP TABLE IF EXISTS images';
    await DatabaseService.getInstance().executeSql(query);
  }
}
```

## 📈 Performance

### **Índices**
```sql
-- Índices para performance
CREATE INDEX idx_forms_order_service_id ON forms(order_service_id);
CREATE INDEX idx_forms_form_type ON forms(form_type);
CREATE INDEX idx_forms_synced ON forms(synced);

CREATE INDEX idx_responses_form_id ON responses(form_id);
CREATE INDEX idx_responses_question_id ON responses(question_id);
CREATE INDEX idx_responses_synced ON responses(synced);

CREATE INDEX idx_images_response_id ON images(response_id);
CREATE INDEX idx_images_synced ON images(synced);

CREATE INDEX idx_sync_queue_status ON sync_queue(status);
CREATE INDEX idx_sync_queue_created_at ON sync_queue(created_at);

CREATE INDEX idx_offline_orders_order_service_id ON offline_orders(order_service_id);
CREATE INDEX idx_offline_orders_downloaded_at ON offline_orders(downloaded_at);

CREATE INDEX idx_cache_key ON cache(key);
CREATE INDEX idx_cache_expires_at ON cache(expires_at);
```

### **Otimizações**
```typescript
// Limpeza automática
class DatabaseMaintenance {
  async performMaintenance(): Promise<void> {
    await this.cleanExpiredCache();
    await this.cleanOldSyncItems();
    await this.optimizeDatabase();
  }

  private async cleanOldSyncItems(): Promise<void> {
    const query = `
      DELETE FROM sync_queue 
      WHERE status = 'completed' 
      AND created_at < datetime('now', '-30 days')
    `;
    
    await DatabaseService.getInstance().executeSql(query);
  }

  private async optimizeDatabase(): Promise<void> {
    await DatabaseService.getInstance().executeSql('VACUUM');
    await DatabaseService.getInstance().executeSql('ANALYZE');
  }
}
```

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **1. Banco não inicializa**
```typescript
// Verificar permissões
const checkPermissions = async (): Promise<boolean> => {
  try {
    await SQLite.openDatabase('test.db');
    return true;
  } catch (error) {
    console.error('Erro de permissão:', error);
    return false;
  }
};
```

#### **2. Dados não salvam**
```typescript
// Verificar transações
const saveWithTransaction = async (data: any): Promise<void> => {
  await DatabaseService.getInstance().executeSql('BEGIN TRANSACTION');
  
  try {
    await this.saveData(data);
    await DatabaseService.getInstance().executeSql('COMMIT');
  } catch (error) {
    await DatabaseService.getInstance().executeSql('ROLLBACK');
    throw error;
  }
};
```

#### **3. Performance lenta**
```typescript
// Verificar índices
const checkIndexes = async (): Promise<void> => {
  const query = "SELECT name FROM sqlite_master WHERE type='index'";
  const result = await DatabaseService.getInstance().executeSql(query);
  console.log('Índices existentes:', result.rows);
};
```

## 🔮 Roadmap

### **Próximas Melhorias**
- **Migrations**: Sistema completo de migrações
- **Backup**: Backup automático do banco
- **Encryption**: Criptografia de dados sensíveis
- **Replication**: Replicação entre dispositivos

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

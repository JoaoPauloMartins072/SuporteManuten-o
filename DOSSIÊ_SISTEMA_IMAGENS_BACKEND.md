# 📸 DOSSIÊ COMPLETO - SISTEMA DE IMAGENS BACKEND

## 📋 **VISÃO GERAL**

Este documento detalha como o sistema de imagens funciona no backend AllTech, incluindo upload, download, armazenamento e processamento de imagens tanto para **FormularioOrdem** quanto para **Procedimento**.

---

## 🏗️ **ARQUITETURA DO SISTEMA**

### **Componentes Principais**

1. **Controllers** - Endpoints para upload/download
2. **UseCases** - Lógica de negócio para processamento
3. **Repositories** - Acesso aos dados
4. **StorageService** - Gerenciamento de arquivos
5. **Entities** - Modelos de dados
6. **DTOs** - Contratos de entrada/saída

---

## 📤 **SISTEMA DE UPLOAD (ENVIO)**

### **1. FormularioOrdem (QuizResponse)**

#### **Endpoint:**
```
POST /api/quizResponse/create
Content-Type: multipart/form-data
Permission: QUIZRESPONSE_CAN_CREATE
```

#### **Estrutura do Request:**
```typescript
interface QuizResponseCreateInputDto {
  OrderServiceId: number;              // ID da ordem de serviço (Required)
  QuizId: number;                     // ID do quiz (Required)
  Response: string;                   // Resposta do quiz (Required)
  Reprovacao: boolean;                // Se foi reprovado (Required)
  Observacao: string;                 // Observação (Required)
  Arquivos: File[];                   // Array de arquivos (multipart/form-data)
}
```

#### **Fluxo de Processamento:**
```
1. Controller recebe FormData
2. UseCase processa arquivos
3. Arquivos salvos no Storage (AWS S3/SharePoint)
4. URLs das imagens salvos na tabela QuizResponseImages
5. Resposta retorna com IDs das imagens
```

#### **Entidades Envolvidas:**
- **QuizResponseEntity** - Resposta principal
- **QuizResponseImagesEntity** - Imagens da resposta

### **2. Procedimento (QuizReportResponse)**

#### **Endpoint:**
```
POST /api/quizReportResponses/create
Content-Type: multipart/form-data
Permission: RESPONSEREPORT_CAN_CREATE
```

#### **Estrutura do Request:**
```typescript
interface QuizReportResponseCreateInputDto {
  OrderServiceId: number;              // ID da ordem de serviço (Required)
  QuizReportId: number;               // ID do quiz report (Required)
  Observacao: string;                 // Observação (Required)
  Verificacao: boolean;               // Verificação (Required)
  Arquivos: File[];                   // Array de arquivos (multipart/form-data)
}
```

#### **Fluxo de Processamento:**
```
1. Controller recebe FormData
2. UseCase processa arquivos
3. Arquivos salvos no Storage (AWS S3/SharePoint)
4. URLs das imagens salvos na tabela QuizReportResponseImages
5. Resposta retorna com IDs das imagens
```

#### **Entidades Envolvidas:**
- **QuizReportResponseEntity** - Resposta principal
- **QuizReportResponseImagesEntity** - Imagens da resposta

---

## 📥 **SISTEMA DE DOWNLOAD (RECEPÇÃO)**

### **1. FormularioOrdem (QuizResponse)**

#### **Endpoint:**
```
GET /api/quizResponse/searchOrderService?orderServiceId={id}
Permission: QUIZRESPONSE_CAN_READ
```

#### **Estrutura da Resposta:**
```json
[
  {
    "orderServiceId": 226,
    "quizId": 1,
    "resposta": "OK",
    "reprovacao": false,
    "observacao": "Comentário",
    "imagens": [
      {
        "id": "abc123-def456-ghi789",
        "fileName": "image_001.jpg"
      }
    ]
  }
]
```

#### **Fluxo de Processamento:**
```
1. Controller recebe orderServiceId
2. UseCase busca QuizResponse por orderServiceId
3. Para cada resposta, busca imagens na QuizResponseImages
4. Retorna lista com URLs das imagens (não os dados binários)
```

### **2. Procedimento (QuizReportResponse)**

#### **Endpoint:**
```
GET /api/quizReportResponses?orderServiceId={id}
Permission: RESPONSEREPORT_CAN_READ
```

#### **Estrutura da Resposta:**
```json
[
  {
    "quizReportId": 1,
    "orderServiceId": 226,
    "observacao": "Comentário",
    "verificacao": true,
    "imagens": [
      {
        "id": "abc123-def456-ghi789",
        "fileName": "image_001.jpg"
      }
    ]
  }
]
```

#### **Fluxo de Processamento:**
```
1. Controller recebe orderServiceId
2. UseCase busca QuizReportResponse por orderServiceId
3. Para cada resposta, busca imagens na QuizReportResponseImages
4. Retorna lista com URLs das imagens (não os dados binários)
```

---

## 🖼️ **SISTEMA DE STORAGE**

### **Download de Imagens**

#### **Endpoint:**
```
GET /api/storage/image/{imageId}
Permission: STORAGE_CAN_READ
Response: Stream (dados binários da imagem)
```

#### **Fluxo de Processamento:**
```
1. Controller recebe imageId
2. UseCase busca arquivo no Storage Service
3. Retorna Stream com dados binários da imagem
4. Cache implementado para otimização
```

#### **Características:**
- **Cache:** Implementado com HybridCache
- **Storage:** AWS S3 ou SharePoint
- **Response:** Stream direto (Content-Type automático)
- **Performance:** Cache com tags para invalidação

---

## 🗄️ **ESTRUTURA DO BANCO DE DADOS**

### **Tabelas Principais**

#### **1. QuizResponse (FormularioOrdem)**
```sql
CREATE TABLE QuizResponse (
    Id INTEGER PRIMARY KEY,
    OrderServiceId INTEGER NOT NULL,
    QuizId INTEGER NOT NULL,
    Response TEXT NOT NULL,
    Reprovacao BOOLEAN NOT NULL,
    Observacao TEXT,
    CreatedAt TIMESTAMP,
    UpdatedAt TIMESTAMP
);
```

#### **2. QuizResponseImages (FormularioOrdem)**
```sql
CREATE TABLE QuizResponseImages (
    Id INTEGER PRIMARY KEY,
    QuizResponseId INTEGER NOT NULL,
    ImagemUrl TEXT NOT NULL,        -- URL/ID da imagem no storage
    OriginalFileName TEXT NOT NULL, -- Nome original do arquivo
    CreatedAt TIMESTAMP,
    UpdatedAt TIMESTAMP,
    FOREIGN KEY (QuizResponseId) REFERENCES QuizResponse(Id)
);
```

#### **3. QuizReportResponse (Procedimento)**
```sql
CREATE TABLE QuizReportResponse (
    Id INTEGER PRIMARY KEY,
    OrderServiceId INTEGER NOT NULL,
    QuizReportId INTEGER NOT NULL,
    Observacao TEXT,
    Verificacao BOOLEAN NOT NULL,
    CreatedAt TIMESTAMP,
    UpdatedAt TIMESTAMP
);
```

#### **4. QuizReportResponseImages (Procedimento)**
```sql
CREATE TABLE QuizReportResponseImages (
    Id INTEGER PRIMARY KEY,
    QuizReportResponseId INTEGER NOT NULL,
    ImagemUrl TEXT NOT NULL,        -- URL/ID da imagem no storage
    OriginalFileName TEXT NOT NULL, -- Nome original do arquivo
    CreatedAt TIMESTAMP,
    UpdatedAt TIMESTAMP,
    FOREIGN KEY (QuizReportResponseId) REFERENCES QuizReportResponse(Id)
);
```

---

## 🔧 **SERVIÇOS E REPOSITÓRIOS**

### **Storage Service**

#### **Interface:**
```csharp
public interface IStorageService
{
    Task<GraphSharepointFileOutputDto> UploadFileAsync(
        Stream fileStream, 
        string directory, 
        string originalFileName, 
        CancellationToken cancellationToken);
    
    Task<Stream> DownloadFileAsync(
        string fileId, 
        CancellationToken cancellationToken);
    
    Task DeleteFileAsync(
        string fileId, 
        CancellationToken cancellationToken);
    
    Task<IEnumerable<StorageFileOutputDto>> ListFilesAsync(
        StorageListInputDto input, 
        CancellationToken cancellationToken);
    
    Task<string> GeneratePublicUrl(
        string fileId, 
        CancellationToken cancellationToken);
    
    Task<GraphSharepointFileOutputDto> GetFileByIdAsync(
        string fileId, 
        CancellationToken cancellationToken);
}
```

### **Repositories**

#### **QuizResponseImagesRepository:**
```csharp
public async Task<IEnumerable<QuizResponseImagesEntity>> GetByResponseIdAsync(
    int quizResponseId, 
    CancellationToken cancellationToken)
{
    return await _dbSet
        .AsNoTracking()
        .Where(x => x.QuizResponseId.Equals(quizResponseId))
        .ToListAsync(cancellationToken);
}
```

#### **QuizReportResponseImagesRepository:**
```csharp
public async Task<IEnumerable<QuizReportResponseImagesEntity>> GetByResponseIdAsync(
    int id, 
    CancellationToken cancellationToken)
{
    return await _dbSet
        .AsNoTracking()
        .Where(x => x.QuizReportResponseId == id)
        .ToListAsync(cancellationToken);
}
```

---

## 📊 **DTOs DE ENTRADA E SAÍDA**

### **Upload DTOs**

#### **QuizResponseCreateInputDto:**
```csharp
public class QuizResponseCreateInputDto
{
    public int OrderServiceId { get; set; }
    public int QuizId { get; set; }
    public string Response { get; set; } = string.Empty;
    public bool Reprovacao { get; set; }
    public string Observacao { get; set; } = string.Empty;
    public IFormFileCollection Arquivos { get; set; }
}
```

#### **QuizReportResponseCreateInputDto:**
```csharp
public class QuizReportResponseCreateInputDto
{
    public int OrderServiceId { get; set; }
    public int QuizReportId { get; set; }
    public string Observacao { get; set; } = string.Empty;
    public bool Verificacao { get; set; }
    public IFormFileCollection Arquivos { get; set; }
}
```

### **Download DTOs**

#### **QuizResponseImageGetOutputDto:**
```csharp
public class QuizResponseImageGetOutputDto
{
    public string Id { get; set; } = null!;        // URL/ID da imagem
    public string FileName { get; set; } = null!;  // Nome original
}
```

#### **QuizResponseGetByOrderServiceOutputDto:**
```csharp
public record QuizResponseGetByOrderServiceOutputDto
{
    [JsonPropertyName("orderServiceId")]
    public int OrderServiceId { get; set; }

    [JsonPropertyName("quizId")]
    public int QuizId { get; set; }

    [JsonPropertyName("resposta")]
    public string Response { get; set; } = string.Empty;

    [JsonPropertyName("reprovacao")]
    public bool Reprovacao { get; set; }

    [JsonPropertyName("imagens")]
    public IEnumerable<QuizResponseImageGetOutputDto> Imagens { get; set; } = [];

    [JsonPropertyName("observacao")]
    public string Observacao { get; set; } = string.Empty;
}
```

---

## 🔄 **FLUXO COMPLETO**

### **Upload (Frontend → Backend)**
```
1. Frontend captura imagem → URI local
2. Frontend converte URI → Base64
3. Frontend converte Base64 → Blob
4. Frontend cria FormData com Blobs
5. POST /api/quizResponse/create ou /api/quizReportResponses/create
6. Backend recebe FormData
7. Backend processa arquivos via StorageService
8. Backend salva URLs na tabela de imagens
9. Backend retorna sucesso com IDs
```

### **Download (Backend → Frontend)**
```
1. Frontend faz GET /api/quizResponse/searchOrderService?orderServiceId={id}
2. Backend retorna lista com URLs das imagens
3. Para cada URL, Frontend faz GET /api/storage/image/{imageId}
4. Backend retorna Stream com dados binários
5. Frontend converte Stream → Base64 → URI de exibição
6. Frontend exibe imagens
```

---

## ⚠️ **PONTOS IMPORTANTES**

### **1. Permissões Necessárias**
- **Upload:** `QUIZRESPONSE_CAN_CREATE` ou `RESPONSEREPORT_CAN_CREATE`
- **Download:** `QUIZRESPONSE_CAN_READ` ou `RESPONSEREPORT_CAN_READ`
- **Storage:** `STORAGE_CAN_READ`

### **2. Formato de Dados**
- **Upload:** `multipart/form-data` com arquivos
- **Download:** JSON com URLs das imagens
- **Imagens:** Stream binário direto

### **3. Cache**
- **Respostas:** Cache com tags para invalidação
- **Storage:** Cache de arquivos para performance
- **Chaves:** Baseadas em IDs para consistência

### **4. Performance**
- **Async/Await:** Todos os métodos são assíncronos
- **NoTracking:** Queries sem tracking para performance
- **Pagination:** Suporte a paginação onde necessário

### **5. Segurança**
- **Authorization:** Todos os endpoints protegidos
- **Permissions:** Controle granular por funcionalidade
- **Validation:** Validação de entrada em todos os DTOs

---

## 🚀 **MELHORIAS FUTURAS**

1. **Compressão Automática**: Implementar compressão de imagens no upload
2. **Thumbnails**: Geração automática de miniaturas
3. **CDN**: Implementar CDN para distribuição global
4. **Watermark**: Adicionar marca d'água nas imagens
5. **Metadata**: Armazenar metadados EXIF das imagens
6. **Batch Operations**: Operações em lote para múltiplas imagens

---

## 📝 **CONCLUSÃO**

O sistema de imagens do backend AllTech é robusto e escalável, com separação clara entre FormularioOrdem e Procedimento. A arquitetura baseada em Storage Service permite flexibilidade na escolha do provedor (AWS S3, SharePoint, etc.), enquanto o sistema de cache otimiza a performance.

O sistema está preparado para escalar e pode ser facilmente estendido para suportar novos tipos de arquivo ou funcionalidades adicionais conforme necessário.

**Principais Características:**
- ✅ Separação clara entre FormularioOrdem e Procedimento
- ✅ Sistema de cache otimizado
- ✅ Controle de permissões granular
- ✅ Suporte a múltiplos formatos de arquivo
- ✅ Arquitetura escalável e flexível
- ✅ Tratamento de erros robusto

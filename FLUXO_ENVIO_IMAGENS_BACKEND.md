# Fluxo de Envio de Imagens - React Native para Backend

## Resumo Executivo

Este documento explica como o React Native está atualmente enviando imagens para o backend, especificamente para que o Guilherme possa implementar o mesmo padrão para as assinaturas.

## Fluxo Atual de Envio de Imagens

### 1. Captura e Processamento no React Native

#### 1.1 Conversão para Base64
- **Localização**: `src/services/imageBase64Service.ts` e `src/hooks/useImageBase64.ts`
- **Processo**: As imagens são convertidas para base64 usando `expo-file-system`
- **Formato**: Data URI (`data:image/png;base64,iVBORw0KGgo...`)
- **Compressão**: Aplicada antes da conversão (qualidade 0.8, max 1920x1080)

```typescript
// Exemplo de conversão
const base64 = await ImageBase64Service.convertUriToBase64(imageUri);
// Resultado: "data:image/png;base64,iVBORw0KGgoAAAA..."
```

#### 1.2 Estrutura de Dados
```typescript
interface ImageBase64Data {
  id: string;
  fileName: string;
  base64: string;        // Data URI completo
  mimeType: string;      // image/png, image/jpeg
  size: number;          // Tamanho em bytes
  uploadedAt: string;    // ISO timestamp
}
```

#### 1.3 Processamento nos Componentes
- **FormularioOrdem**: Usa `convertArrayToBase64` para processar imagens
- **Procedimento**: Usa `convertArrayToBase64` para processar imagens
- **Estados**: `formImagesBase64` e `procedimentoImagesBase64` armazenam dados base64

### 2. Envio para Backend

#### 2.1 Formato de Envio: FormData (NÃO Base64 Direto)

**IMPORTANTE**: Embora as imagens sejam processadas como base64 internamente, elas são enviadas como **FormData** para o backend.

#### 2.2 Processo de Envio (CONFIRMADO)

1. **Conversão Base64 → URI → Blob**:
```typescript
// 1. Converter base64 de volta para URIs
const arquivosUri = imagensBase64.map(img => ImageBase64Service.convertBase64ToUri(img.base64));

// 2. Converter URI para Blob
const uriToBlob = async (uri: string): Promise<Blob> => {
  const response = await fetch(uri);
  const blob = await response.blob();
  return blob;
};
```

2. **Criação do FormData**:
```typescript
const formData = new FormData();

// Campos básicos
formData.append("OrderServiceId", orderServiceId.toString());
formData.append("QuizId", quizId.toString());
formData.append("Observacao", observacao || 'N/A');
formData.append("Reprovacao", reprovacao ? 'true' : 'false');
formData.append("Response", responseValue);

// Imagens como arquivos
for (const uri of arquivosUri) {
  const blob = await uriToBlob(uri);
  formData.append('Arquivos', blob, `image_${Date.now()}.jpg`);
}
```

3. **Requisição HTTP**:
```typescript
const response = await api.post('quizResponse/create', formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
```

#### 2.3 Fluxo Completo Confirmado
1. **Captura**: Imagens capturadas como URIs (`file://` ou `data:`)
2. **Conversão**: URIs → Base64 (para processamento interno)
3. **Armazenamento**: Base64 armazenado em estados dos componentes
4. **Envio**: Base64 → URI → Blob → FormData → Backend

### 3. Endpoints Utilizados

#### 3.1 Quiz Response (Imagens de Procedimento)
- **Endpoint**: `POST /api/quizResponse/create`
- **Parâmetros**: OrderServiceId, QuizId, Observacao, Reprovacao, Response
- **Arquivos**: Campo `Arquivos` (múltiplos arquivos)
- **Content-Type**: `multipart/form-data`

#### 3.2 Quiz Report Responses
- **Endpoint**: `POST /api/quizReportResponses/create`
- **Parâmetros**: OrderServiceId, QuizReportId, Observacao
- **Arquivos**: Campo `Arquivos` (múltiplos arquivos)
- **Content-Type**: `multipart/form-data`

### 4. Estrutura de Armazenamento no Backend

#### 4.1 Como as Imagens Chegam
- **Formato**: `IFormFile` (arquivos binários)
- **Headers**: `Content-Type: multipart/form-data`
- **Nomenclatura**: `Arquivos` (campo de arquivo)
- **Múltiplos**: Array de arquivos no mesmo campo

#### 4.2 Estrutura Esperada pelo Backend
```csharp
public class QuizResponseRequest
{
    public int OrderServiceId { get; set; }
    public int QuizId { get; set; }
    public string Observacao { get; set; }
    public bool Reprovacao { get; set; }
    public string Response { get; set; }
    public IFormFile[] Arquivos { get; set; } // Array de arquivos
}
```

### 5. Implementação para Assinaturas

#### 5.1 Endpoint Sugerido
```
POST /api/assinatura/create
Content-Type: multipart/form-data
```

#### 5.2 Campos do FormData
```typescript
const formData = new FormData();
formData.append("OrderServiceId", orderServiceId.toString());
formData.append("ClienteNome", clienteNome);
formData.append("ClienteEmail", clienteEmail);
formData.append("DataAssinatura", dataAssinatura);

// Assinatura como arquivo
const blob = await uriToBlob(assinaturaBase64Uri);
formData.append('Assinatura', blob, `assinatura_${orderServiceId}_${Date.now()}.png`);
```

#### 5.3 Modelo Backend Sugerido
```csharp
public class AssinaturaRequest
{
    public int OrderServiceId { get; set; }
    public string ClienteNome { get; set; }
    public string ClienteEmail { get; set; }
    public string DataAssinatura { get; set; }
    public IFormFile Assinatura { get; set; } // Arquivo único
}
```

### 6. Download de Imagens

#### 6.1 Endpoint Atual
```
GET /api/storage/image/{imageId}
Response-Type: blob
```

#### 6.2 Processo no React Native
```typescript
const response = await api.get(`/storage/image/${imageId}`, { 
  responseType: 'blob' 
});

const blob = response.data;
const url = URL.createObjectURL(blob);
```

### 7. Estrutura de Diretórios Sugerida

#### 7.1 Organização de Arquivos
```
/Storage/
  /Clientes/
    /{ClienteId}/
      /OrdensServico/
        /{OrderServiceId}/
          /procedimentos/     // Imagens de procedimento
          /assinatura/        // Assinaturas
          /documentos/        // Outros documentos
```

#### 7.2 Nomenclatura de Arquivos
- **Procedimentos**: `{OrderServiceId}_{QuizId}_{timestamp}.jpg`
- **Assinaturas**: `{OrderServiceId}_assinatura_{timestamp}.png`
- **Documentos**: `{OrderServiceId}_{tipo}_{timestamp}.{ext}`

### 8. Resposta da API

#### 8.1 Sucesso
```json
{
  "success": true,
  "message": "Assinatura salva com sucesso",
  "data": {
    "id": 123,
    "orderServiceId": 225,
    "assinaturaUrl": "https://api.exemplo.com/storage/assinatura/225_assinatura_123.png",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### 8.2 Erro
```json
{
  "success": false,
  "message": "Erro ao processar assinatura",
  "errors": ["Campo OrderServiceId é obrigatório"]
}
```

## Pontos Importantes para o Backend

### 1. **NÃO usar Base64 diretamente**
- O React Native envia como `IFormFile` via FormData
- Base64 é processado internamente no mobile antes do envio

### 2. **Usar IFormFile**
- Seguir o mesmo padrão das outras rotas
- Facilitar o armazenamento em SharePoint ou sistema de arquivos

### 3. **Salvar na pasta do cliente**
- Organizar por cliente/ordem de serviço
- Usar subpasta `/assinatura` para assinaturas

### 4. **Retornar URL**
- Após upload, retornar URL completa da imagem
- Facilitar download posterior

### 5. **Validação**
- Validar arquivo de imagem (PNG/JPG)
- Validar tamanho máximo
- Validar campos obrigatórios

## Exemplo de Implementação Backend (C#)

```csharp
[HttpPost("create")]
public async Task<IActionResult> CreateAssinatura([FromForm] AssinaturaRequest request)
{
    try
    {
        // Validar arquivo
        if (request.Assinatura == null || request.Assinatura.Length == 0)
        {
            return BadRequest("Arquivo de assinatura é obrigatório");
        }

        // Validar tipo de arquivo
        var allowedTypes = new[] { "image/png", "image/jpeg" };
        if (!allowedTypes.Contains(request.Assinatura.ContentType))
        {
            return BadRequest("Tipo de arquivo não permitido");
        }

        // Criar diretório
        var clientePath = Path.Combine("Storage", "Clientes", request.ClienteId.ToString(), "OrdensServico", request.OrderServiceId.ToString(), "assinatura");
        Directory.CreateDirectory(clientePath);

        // Nome do arquivo
        var fileName = $"{request.OrderServiceId}_assinatura_{DateTime.Now:yyyyMMddHHmmss}.png";
        var filePath = Path.Combine(clientePath, fileName);

        // Salvar arquivo
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await request.Assinatura.CopyToAsync(stream);
        }

        // Salvar no banco
        var assinatura = new Assinatura
        {
            OrderServiceId = request.OrderServiceId,
            ClienteNome = request.ClienteNome,
            ClienteEmail = request.ClienteEmail,
            DataAssinatura = DateTime.Parse(request.DataAssinatura),
            UrlAssinatura = $"/storage/assinatura/{fileName}",
            CreatedAt = DateTime.UtcNow
        };

        await _context.Assinaturas.AddAsync(assinatura);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            success = true,
            message = "Assinatura salva com sucesso",
            data = new
            {
                id = assinatura.Id,
                orderServiceId = assinatura.OrderServiceId,
                assinaturaUrl = assinatura.UrlAssinatura,
                createdAt = assinatura.CreatedAt
            }
        });
    }
    catch (Exception ex)
    {
        return StatusCode(500, new
        {
            success = false,
            message = "Erro interno do servidor",
            error = ex.Message
        });
    }
}
```

## Conclusão

O fluxo atual funciona bem e deve ser replicado para assinaturas:
1. React Native processa imagens como base64 internamente
2. Converte base64 para blob antes do envio
3. Envia via FormData como `IFormFile`
4. Backend recebe arquivo binário e salva no sistema de arquivos
5. Retorna URL para acesso posterior

Este padrão garante compatibilidade, performance e facilita o armazenamento no SharePoint conforme solicitado pelo Vinicius.

## ✅ CONFIRMAÇÃO DO FLUXO

### Arquivos Analisados:
- ✅ `src/services/imageBase64Service.ts` - Serviço de conversão base64
- ✅ `src/hooks/useImageBase64.ts` - Hook para gerenciar imagens
- ✅ `src/services/quizResponseService.ts` - Serviço de envio (linhas 34-100)
- ✅ `src/components/FormularioOrdem.tsx` - Componente que usa o fluxo
- ✅ `src/components/Procedimento.tsx` - Componente que usa o fluxo

### Fluxo Confirmado:
1. **Captura**: Imagens capturadas como URIs
2. **Processamento**: URIs → Base64 (via `ImageBase64Service.convertUriToBase64`)
3. **Armazenamento**: Base64 armazenado em estados (`formImagesBase64`, `procedimentoImagesBase64`)
4. **Envio**: Base64 → URI (via `ImageBase64Service.convertBase64ToUri`) → Blob → FormData
5. **Backend**: Recebe `IFormFile` via `multipart/form-data`

### Código Crítico Confirmado:
```typescript
// Em quizResponseService.ts (linhas 41-42):
const arquivosUri = imagensBase64.map(img => ImageBase64Service.convertBase64ToUri(img.base64));

// Em quizResponseService.ts (linhas 62-63):
const blob = await uriToBlob(uri);
formData.append('Arquivos', blob, `image_${Date.now()}.jpg`);
```

**CONCLUSÃO**: O fluxo documentado está CORRETO e pode ser replicado para assinaturas.

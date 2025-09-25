# Regras de Negócio Imutáveis - AllTec Mobile

## ⚠️ IMPORTANTE
**ESTAS REGRAS NÃO PODEM SER ALTERADAS SEM IMPACTO NO SISTEMA**

Esta documentação deve ser consultada antes de qualquer alteração no código para evitar quebras.

---

## 🔐 Autenticação e Sessão

### Regras Imutáveis
1. **Token de Autenticação**
   - Token deve ser incluído em todas as requisições via header `Authorization: Bearer {token}`
   - Token expirado deve disparar refresh automático
   - Se refresh falhar, deve fazer logout automático
   - Usuário desabilitado deve ser redirecionado para login

2. **Gerenciamento de Sessão**
   - Token deve ser armazenado de forma segura (AsyncStorage)
   - Logout deve limpar token e redirecionar para login
   - Sessão deve ser mantida entre reinicializações do app

### Arquivos Críticos
- `src/services/api.ts` - Interceptors de autenticação
- `src/services/tokenService.ts` - Gerenciamento de token
- `src/services/authService.ts` - Operações de autenticação

---

## 📱 Modo Offline

### Regras Imutáveis
1. **Detecção de Conectividade**
   - App deve funcionar offline
   - Dados devem ser salvos localmente quando offline
   - Sincronização automática quando voltar online

2. **Fila de Envio**
   - Dados offline devem ser enviados em ordem (FIFO)
   - Falha no envio deve manter dados na fila
   - Sucesso no envio deve remover dados da fila

3. **Cache Local**
   - Dados baixados devem ser armazenados localmente
   - Cache deve ser usado quando offline
   - Cache deve ser atualizado quando online

### Arquivos Críticos
- `src/hooks/useOfflineMode.ts` - Detecção de conectividade
- `src/services/offlineResponseService.ts` - Gerenciamento offline
- `src/hooks/offline/useOutboxSync.ts` - Sincronização de fila

---

## 🖼️ Sistema de Imagens

### Regras Imutáveis
1. **Processamento de Imagens**
   - Imagens devem ser convertidas para base64 internamente
   - Base64 deve ser convertido para blob antes do envio
   - Envio deve usar FormData com Content-Type: multipart/form-data

2. **Fluxo de Envio**
   - Captura → Base64 → Armazenamento → URI → Blob → FormData → Backend
   - Backend recebe IFormFile, NÃO base64 direto
   - Imagens devem ser comprimidas antes da conversão

3. **Armazenamento**
   - Imagens devem ser salvas na pasta do cliente/ordem de serviço
   - Assinaturas devem ser salvas em subpasta /assinatura
   - Nomenclatura: {OrderServiceId}_{tipo}_{timestamp}.{ext}

### Arquivos Críticos
- `src/services/imageBase64Service.ts` - Conversão de imagens
- `src/services/quizResponseService.ts` - Envio de imagens
- `src/hooks/useImageBase64.ts` - Hook de gerenciamento

---

## 📋 Formulários e Quiz

### Regras Imutáveis
1. **Estrutura de Dados**
   - Cada pergunta deve ter ID único
   - Respostas devem ser vinculadas ao OrderServiceId
   - Imagens devem ser vinculadas às respostas

2. **Validação**
   - Campos obrigatórios devem ser validados
   - Imagens devem ter tamanho máximo
   - Respostas devem ser salvas mesmo se offline

3. **Envio de Dados**
   - FormularioOrdem usa endpoint `/quizResponse/create`
   - Procedimento usa endpoint `/quizReportResponses/create`
   - Comissionamento usa endpoint `/orderServiceResponse/create`

### Arquivos Críticos
- `src/components/FormularioOrdem.tsx` - Formulário principal
- `src/components/Procedimento.tsx` - Procedimentos (SIMPLIFICADO)
- `src/components/Comissionamento.tsx` - Comissionamento

---

## 🏗️ Ordem de Serviço (OS)

### Regras Imutáveis
1. **Estados da OS**
   - PENDENTE: Aguardando execução
   - EM_ANDAMENTO: Sendo executada
   - FINALIZADA: Concluída com sucesso
   - CANCELADA: Cancelada pelo usuário

2. **Download de OS**
   - OS deve ser baixável quando finalizada
   - Download deve funcionar offline (se já baixada)
   - OS deve ser reenviável se houver falha

3. **Assinatura**
   - OS só pode ser finalizada com assinatura
   - Assinatura deve incluir dados do cliente
   - Assinatura deve ser enviada como imagem

### Arquivos Críticos
- `src/screens/OsAgendados.tsx` - Lista de OS
- `src/screens/DetalheOrdem.tsx` - Detalhes da OS
- `src/components/Assinatura/` - Sistema de assinatura

---

## 🔄 Sincronização e Cache

### Regras Imutáveis
1. **Estratégia de Sincronização**
   - Dados devem ser sincronizados em background
   - Conflitos devem ser resolvidos priorizando dados do servidor
   - Sincronização deve ser incremental quando possível

2. **Gerenciamento de Cache**
   - Cache deve ter TTL (Time To Live)
   - Cache deve ser limpo periodicamente
   - Cache deve ser compactado para economizar espaço

3. **Retry e Fallback**
   - Falhas de rede devem ter retry automático
   - Dados offline devem ser usados como fallback
   - Usuário deve ser notificado sobre status de sincronização

### Arquivos Críticos
- `src/services/syncService.ts` - Sincronização
- `src/services/simpleCacheService.ts` - Cache local
- `src/context/CacheSyncContext.tsx` - Contexto de sincronização
- `src/utils/sync/syncAlgorithm.ts` - Algoritmo de sincronização (SIMPLIFICADO)

---

## 🎯 Componentes e Interface

### Regras Imutáveis
1. **Estados de Botões**
   - Botões devem mostrar estados: normal, carregando, enviado, erro
   - Estados devem ser consistentes em todo o app
   - Botões devem ser desabilitados durante operações

2. **Validação de Formulários**
   - Campos obrigatórios devem ser destacados
   - Mensagens de erro devem ser claras
   - Formulários devem ser submetidos apenas se válidos

3. **Feedback do Usuário**
   - Operações devem mostrar progresso
   - Sucessos devem ser confirmados
   - Erros devem ser informados com opções de ação

### Arquivos Críticos
- `src/hooks/useButtonStates.ts` - Estados de botões
- `src/hooks/useFormValidation.ts` - Validação de formulários
- `src/components/common/ValidationMessage.tsx` - Mensagens de validação

---

## 📊 Logs e Monitoramento

### Regras Imutáveis
1. **Níveis de Log**
   - 🚀 Início de operação
   - ✅ Sucesso
   - ❌ Erro
   - ⚠️ Aviso
   - 📱 Operação offline
   - 🔄 Sincronização
   - 📤 Envio de dados
   - 📥 Recebimento de dados

2. **Logs Essenciais**
   - Autenticação e autorização
   - Envio/recebimento de dados
   - Operações offline
   - Erros críticos
   - Estados de sincronização

3. **Logs a Evitar**
   - Debug excessivo
   - Dados sensíveis
   - Logs em loops
   - Informações desnecessárias

### Arquivos Críticos
- `src/utils/logging/logger.ts` - Sistema de logs
- `docs/LOGGING_RULES.md` - Regras de logging

---

## 🔧 Configuração e Ambiente

### Regras Imutáveis
1. **URLs de API**
   - URLs devem ser configuráveis por ambiente
   - URLs devem ser mantidas em arquivo de configuração
   - Mudanças de URL devem ser testadas antes de deploy

2. **Configurações Offline**
   - Timeouts devem ser configuráveis
   - Tamanhos de cache devem ser limitados
   - Políticas de retry devem ser definidas

3. **Configurações de Imagem**
   - Qualidade de compressão deve ser configurável
   - Tamanhos máximos devem ser definidos
   - Formatos suportados devem ser listados

### Arquivos Críticos
- `src/services/api.ts` - Configuração de API
- `src/config/offlineConfig.ts` - Configurações offline
- `src/config/loggingConfig.ts` - Configurações de log

---

## ⚡ Performance e Otimização

### Regras Imutáveis
1. **Carregamento de Dados**
   - Dados devem ser carregados sob demanda
   - Paginação deve ser implementada para listas grandes
   - Cache deve ser usado para evitar requisições desnecessárias

2. **Processamento de Imagens**
   - Imagens devem ser comprimidas antes do envio
   - Thumbnails devem ser gerados para preview
   - Imagens grandes devem ser processadas em background

3. **Gerenciamento de Memória**
   - Componentes devem ser limpos quando desmontados
   - Listeners devem ser removidos
   - Objetos grandes devem ser liberados da memória

### Arquivos Críticos
- `src/services/imageBase64Service.ts` - Compressão de imagens
- `src/hooks/useOfflineData.ts` - Cache de dados
- `src/components/common/` - Componentes otimizados

---

## 🚨 Pontos de Atenção

### ⚠️ NÃO ALTERAR SEM CUIDADO
1. **Fluxo de Autenticação** - Pode quebrar toda a aplicação
2. **Sistema de Imagens** - Crítico para assinaturas e procedimentos
3. **Modo Offline** - Essencial para funcionamento em campo
4. **Endpoints de API** - Podem quebrar integração com backend
5. **Estrutura de Dados** - Pode quebrar sincronização

### ✅ SEMPRE TESTAR
1. Funcionamento offline/online
2. Envio de imagens e assinaturas
3. Sincronização de dados
4. Autenticação e refresh token
5. Download e reenvio de OS

---

## 📝 Checklist de Alterações

Antes de fazer qualquer alteração, verificar:

- [ ] Alteração não quebra regras de autenticação?
- [ ] Alteração não afeta modo offline?
- [ ] Alteração não quebra sistema de imagens?
- [ ] Alteração não afeta sincronização?
- [ ] Alteração foi testada offline e online?
- [ ] Alteração foi testada com imagens?
- [ ] Alteração foi testada com assinaturas?
- [ ] Logs foram ajustados conforme necessário?
- [ ] Documentação foi atualizada se necessário?

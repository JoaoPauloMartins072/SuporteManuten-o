# Fluxos Críticos - AllTec Mobile

## ⚠️ FLUXOS QUE NÃO PODEM SER QUEBRADOS

Esta documentação descreve os fluxos mais críticos do sistema que devem ser mantidos funcionando.

---

## 🔐 Fluxo de Autenticação

### 1. Login
```
Usuário insere credenciais
    ↓
Validar campos obrigatórios
    ↓
POST /auth/login
    ↓
Sucesso: Salvar token + Redirecionar para Home
    ↓
Falha: Mostrar erro + Manter na tela de login
```

### 2. Refresh Token
```
Requisição retorna 401
    ↓
Verificar se não é retry (evitar loop)
    ↓
Chamar refreshTokenCallback
    ↓
Sucesso: Nova requisição com token atualizado
    ↓
Falha: Logout automático + Redirecionar para login
```

### 3. Logout
```
Usuário clica em logout
    ↓
Remover token do AsyncStorage
    ↓
Limpar cache local (opcional)
    ↓
Redirecionar para LoginScreen
```

**Arquivos Críticos:**
- `src/services/api.ts` (interceptors)
- `src/services/authService.ts`
- `src/screens/LoginScreen.tsx`

---

## 📱 Fluxo Offline/Online

### 1. Detecção de Conectividade
```
App inicializa
    ↓
Verificar status de rede
    ↓
Online: Carregar dados da API
    ↓
Offline: Carregar dados do cache local
    ↓
Mostrar indicador de status
```

### 2. Salvamento Offline
```
Usuário preenche formulário
    ↓
Verificar conectividade
    ↓
Offline: Salvar localmente + Mostrar "Salvo Offline"
    ↓
Online: Tentar enviar + Fallback offline se falhar
```

### 3. Sincronização
```
Conectividade restaurada
    ↓
Verificar fila de envio
    ↓
Processar itens da fila (FIFO)
    ↓
Sucesso: Remover da fila + Atualizar cache
    ↓
Falha: Manter na fila + Tentar novamente
```

**Arquivos Críticos:**
- `src/hooks/useOfflineMode.ts`
- `src/services/offlineResponseService.ts`
- `src/hooks/offline/useOutboxSync.ts`

---

## 🖼️ Fluxo de Imagens

### 1. Captura de Imagem
```
Usuário seleciona/captura imagem
    ↓
Validar tipo e tamanho
    ↓
Comprimir imagem (qualidade 0.8, max 1920x1080)
    ↓
Converter para base64
    ↓
Armazenar em estado local
```

### 2. Envio de Imagem
```
Usuário envia formulário
    ↓
Verificar se tem imagens base64
    ↓
Converter base64 → URI → Blob
    ↓
Criar FormData com blob
    ↓
POST com Content-Type: multipart/form-data
    ↓
Backend recebe IFormFile
```

### 3. Download de Imagem
```
App precisa exibir imagem
    ↓
Verificar se está no cache local
    ↓
Cache: Exibir diretamente
    ↓
Sem cache: GET /storage/image/{id}
    ↓
Converter blob → URL → Exibir
```

**Arquivos Críticos:**
- `src/services/imageBase64Service.ts`
- `src/services/quizResponseService.ts`
- `src/hooks/useImageBase64.ts`

---

## 📋 Fluxo de Formulários

### 1. FormularioOrdem
```
Carregar perguntas da API
    ↓
Usuário responde perguntas
    ↓
Usuário adiciona imagens (opcional)
    ↓
Validar campos obrigatórios
    ↓
Enviar via submitQuizResponse()
    ↓
Endpoint: /quizResponse/create
```

### 2. Procedimento
```
Carregar perguntas de procedimento
    ↓
Usuário comenta e adiciona imagens
    ↓
Enviar via enviarRespostasQuiz()
    ↓
Endpoint: /quizReportResponses/create
```

### 3. Comissionamento
```
Carregar checklist de comissionamento
    ↓
Usuário marca itens OK/NOK
    ↓
Enviar via enviarRespostasComissionamento()
    ↓
Endpoint: /orderServiceResponse/create
```

**Arquivos Críticos:**
- `src/components/FormularioOrdem.tsx`
- `src/components/Procedimento.tsx`
- `src/components/Comissionamento.tsx`

---

## ✍️ Fluxo de Assinatura

### 1. Captura de Assinatura
```
Usuário clica "Capturar Assinatura"
    ↓
Abrir modal de assinatura
    ↓
Cliente assina na tela
    ↓
Converter para base64 (PNG)
    ↓
Armazenar em estado local
```

### 2. Dados do Cliente
```
Usuário preenche nome e email
    ↓
Validar campos obrigatórios
    ↓
Armazenar junto com assinatura
```

### 3. Finalização da OS
```
Verificar se tem assinatura e dados do cliente
    ↓
Converter assinatura base64 → URI → Blob
    ↓
Criar FormData com dados + assinatura
    ↓
POST /assinatura/create
    ↓
Marcar OS como FINALIZADA
```

**Arquivos Críticos:**
- `src/components/Assinatura/Assinatura.tsx`
- `src/components/Assinatura/CapturaAssinatura.tsx`
- `src/components/Assinatura/ModalAssinatura.tsx`

---

## 🏗️ Fluxo de Ordem de Serviço

### 1. Carregamento de OS
```
App inicializa
    ↓
GET /orderService/agendadas
    ↓
Filtrar por usuário logado
    ↓
Mostrar lista com status
    ↓
Permitir seleção de OS
```

### 2. Execução de OS
```
Usuário seleciona OS
    ↓
Carregar dados da OS
    ↓
Permitir preenchimento de formulários
    ↓
Permitir captura de assinatura
    ↓
Finalizar quando completo
```

### 3. Download de OS
```
OS finalizada
    ↓
Gerar PDF da OS
    ↓
Disponibilizar para download
    ↓
Funcionar offline se já baixada
```

**Arquivos Críticos:**
- `src/screens/OsAgendados.tsx`
- `src/screens/DetalheOrdem.tsx`
- `src/services/orderService.ts`

---

## 🔄 Fluxo de Sincronização

### 1. Sincronização Inicial
```
App conecta à internet
    ↓
Verificar última sincronização
    ↓
Buscar dados atualizados
    ↓
Atualizar cache local
    ↓
Processar fila de envio
```

### 2. Sincronização de Dados
```
Dados modificados localmente
    ↓
Adicionar à fila de sincronização
    ↓
Tentar enviar quando online
    ↓
Sucesso: Remover da fila
    ↓
Falha: Manter na fila para retry
```

### 3. Resolução de Conflitos
```
Dados conflitantes detectados
    ↓
Priorizar dados do servidor
    ↓
Atualizar cache local
    ↓
Notificar usuário se necessário
```

**Arquivos Críticos:**
- `src/services/syncService.ts`
- `src/context/CacheSyncContext.tsx`
- `src/utils/sync/syncAlgorithm.ts`

---

## 🎯 Fluxo de Estados de Botões

### 1. Estado Normal
```
Botão habilitado
    ↓
Texto: "Enviar" / "Salvar" / etc.
    ↓
Cor: Primária
    ↓
Ação: Executar operação
```

### 2. Estado Carregando
```
Botão desabilitado
    ↓
Texto: "Enviando..." / "Salvando..."
    ↓
Cor: Secundária
    ↓
Mostrar spinner (opcional)
```

### 3. Estado Enviado
```
Botão desabilitado
    ↓
Texto: "Enviado" / "Salvo"
    ↓
Cor: Sucesso (verde)
    ↓
Manter estado por alguns segundos
```

### 4. Estado Erro
```
Botão habilitado
    ↓
Texto: "Tentar Novamente"
    ↓
Cor: Erro (vermelho)
    ↓
Ação: Retry da operação
```

**Arquivos Críticos:**
- `src/hooks/useButtonStates.ts`
- Componentes que usam botões

---

## 📊 Fluxo de Validação

### 1. Validação de Formulário
```
Usuário preenche campos
    ↓
Validar em tempo real (opcional)
    ↓
Usuário clica "Enviar"
    ↓
Validar todos os campos
    ↓
Campos inválidos: Mostrar erro + Focar campo
    ↓
Campos válidos: Prosseguir com envio
```

### 2. Validação de Imagem
```
Usuário seleciona imagem
    ↓
Verificar tipo de arquivo
    ↓
Verificar tamanho
    ↓
Válida: Processar imagem
    ↓
Inválida: Mostrar erro + Permitir nova seleção
```

### 3. Validação de Conectividade
```
Operação requer internet
    ↓
Verificar status de conectividade
    ↓
Offline: Salvar localmente + Notificar
    ↓
Online: Prosseguir com operação
```

**Arquivos Críticos:**
- `src/hooks/useFormValidation.ts`
- `src/components/common/ValidationMessage.tsx`

---

## 🚨 Pontos de Falha Críticos

### 1. Falha de Autenticação
**Impacto:** Usuário não consegue usar o app
**Ação:** Redirect para login + Limpar dados sensíveis

### 2. Falha no Envio de Imagens
**Impacto:** Dados não são salvos no servidor
**Ação:** Salvar offline + Tentar novamente quando online

### 3. Falha na Sincronização
**Impacto:** Dados podem ficar inconsistentes
**Ação:** Manter dados locais + Tentar sincronizar depois

### 4. Falha no Modo Offline
**Impacto:** App não funciona sem internet
**Ação:** Garantir que dados essenciais estejam em cache

### 5. Falha na Assinatura
**Impacto:** OS não pode ser finalizada
**Ação:** Permitir nova captura + Validar dados do cliente

---

## ✅ Checklist de Testes

Para cada fluxo crítico, testar:

### Autenticação
- [ ] Login com credenciais válidas
- [ ] Login com credenciais inválidas
- [ ] Refresh token automático
- [ ] Logout e limpeza de dados
- [ ] Usuário desabilitado

### Modo Offline
- [ ] Funcionamento sem internet
- [ ] Salvamento offline
- [ ] Sincronização ao voltar online
- [ ] Fila de envio

### Imagens
- [ ] Captura de imagem
- [ ] Compressão e conversão
- [ ] Envio via FormData
- [ ] Download e exibição
- [ ] Diferentes tipos de arquivo

### Formulários
- [ ] Preenchimento e validação
- [ ] Envio online
- [ ] Salvamento offline
- [ ] Sincronização posterior

### Assinatura
- [ ] Captura de assinatura
- [ ] Validação de dados do cliente
- [ ] Envio para backend
- [ ] Finalização da OS

### Sincronização
- [ ] Sincronização automática
- [ ] Resolução de conflitos
- [ ] Retry em caso de falha
- [ ] Performance com muitos dados

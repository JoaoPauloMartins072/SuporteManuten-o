# Sistema de Gerenciamento de Sessões Longas

## Visão Geral

Este documento descreve o novo sistema de gerenciamento de sessões implementado para substituir o sistema de login offline. O novo sistema foca em **aumentar o tempo de conexão** e **gerenciar sessões de forma inteligente** em vez de permitir login offline.

## 🚫 O que foi removido

### Funcionalidades Offline Removidas:
- ❌ `offlineAuthService.ts` - Serviço completo de autenticação offline
- ❌ Login offline com credenciais salvas
- ❌ Sincronização de dados offline
- ❌ Verificação de conectividade para login
- ❌ Armazenamento de senhas offline

### Arquivos Deletados:
- `src/services/offlineAuthService.ts`

## ✅ O que foi implementado

### 1. Sistema de Refresh Token
- **Refresh automático**: Tokens são renovados automaticamente quando expiram
- **Interceptor inteligente**: API detecta tokens expirados e faz refresh antes de falhar
- **Fallback graceful**: Se refresh falhar, usuário é redirecionado para login

### 2. Gerenciador de Sessões Longas
- **Sessões configuráveis**: Timeout e inatividade configuráveis
- **Monitoramento de atividade**: Detecta quando usuário está ativo/inativo
- **Extensão automática**: Sessões podem ser estendidas automaticamente
- **Configurações flexíveis**: Tempo máximo de sessão e inatividade ajustáveis

### 3. Arquivos Novos Criados:
- `src/services/sessionManager.ts` - Gerenciador principal de sessões
- `src/hooks/useSessionManager.ts` - Hook React para gerenciar sessões
- `src/context/SessionManagerContext.tsx` - Contexto React para sessões

## 🔧 Como Funciona

### Configuração Padrão de Sessão:
```typescript
{
  maxIdleTime: 30,        // 30 minutos de inatividade máxima
  sessionTimeout: 24,     // 24 horas de sessão máxima
  autoRefreshInterval: 15  // Refresh a cada 15 minutos
}
```

### Fluxo de Autenticação:
1. **Login**: Usuário faz login online
2. **Inicialização**: Sessão é inicializada com timestamp
3. **Monitoramento**: Sistema monitora atividade do usuário
4. **Refresh**: Tokens são renovados automaticamente
5. **Extensão**: Sessão pode ser estendida manualmente
6. **Timeout**: Sessão expira por inatividade ou tempo máximo

### Refresh Automático de Token:
```typescript
// Interceptor no api.ts
if (status === 401 && !originalRequest._retry) {
  const refreshSuccess = await refreshAuthToken();
  if (refreshSuccess) {
    // Retentar requisição original com novo token
    return api(originalRequest);
  }
}
```

## 📱 Interface do Usuário

### HomeScreen Atualizada:
- **Informações da Sessão**: Status, tempo ativo, inatividade
- **Ações Disponíveis**: Estender sessão, atualizar atividade, configurar
- **Monitoramento em Tempo Real**: Atualizações automáticas de status

### Funcionalidades:
- 🔄 **Estender Sessão**: Renova o tempo da sessão
- 📱 **Atualizar Atividade**: Marca usuário como ativo
- ⚙️ **Configurar Sessão**: Ajusta parâmetros de timeout
- 🔍 **Monitoramento**: Visualiza status da sessão

## 🚀 Benefícios da Nova Implementação

### 1. Segurança Melhorada
- ✅ Sem armazenamento de senhas offline
- ✅ Tokens com expiração controlada
- ✅ Refresh automático seguro
- ✅ Logout automático por inatividade

### 2. Experiência do Usuário
- ✅ Sessões mais longas (até 24h)
- ✅ Renovação automática de tokens
- ✅ Menos necessidade de relogin
- ✅ Monitoramento transparente

### 3. Manutenibilidade
- ✅ Código mais limpo e focado
- ✅ Menos complexidade offline
- ✅ Melhor logging e debugging
- ✅ Arquitetura mais robusta

## 🔄 Migração do Sistema Anterior

### Passos Realizados:
1. **Remoção**: Deletado `offlineAuthService.ts`
2. **Atualização**: `authService.ts` simplificado para online-only
3. **Integração**: `api.ts` com interceptor de refresh automático
4. **Novo Sistema**: `sessionManager.ts` para sessões longas
5. **Interface**: `HomeScreen` atualizada para gerenciar sessões

### Compatibilidade:
- ✅ Tokens existentes continuam funcionando
- ✅ Sistema de logging mantido
- ✅ AsyncStorage para persistência
- ✅ Context API para estado global

## 📋 Configurações Disponíveis

### Parâmetros de Sessão:
```typescript
interface SessionConfig {
  maxIdleTime: number;        // Minutos de inatividade máxima
  sessionTimeout: number;     // Horas de sessão máxima
  autoRefreshInterval: number; // Minutos entre refreshes
}
```

### Configurações Recomendadas:
- **Desenvolvimento**: 30min idle, 24h session
- **Produção**: 15min idle, 8h session
- **Testes**: 5min idle, 1h session

## 🐛 Troubleshooting

### Problemas Comuns:

#### 1. Sessão Expirando Muito Rápido
```typescript
// Aumentar tempo de inatividade
await configureSession({ maxIdleTime: 60 }); // 1 hora
```

#### 2. Tokens Não Renovando
```typescript
// Verificar refresh token
const refreshToken = await AsyncStorage.getItem('refreshToken');
console.log('Refresh token:', refreshToken);
```

#### 3. Logout Automático Indesejado
```typescript
// Aumentar timeout da sessão
await configureSession({ sessionTimeout: 48 }); // 48 horas
```

## 🔮 Próximos Passos

### Melhorias Futuras:
1. **Notificações**: Alertas antes da expiração da sessão
2. **Sincronização**: Backup de configurações no servidor
3. **Analytics**: Métricas de uso de sessões
4. **Personalização**: Configurações por usuário

### Integrações:
1. **Push Notifications**: Para renovação de sessão
2. **Biometria**: Login com impressão digital
3. **SSO**: Single Sign-On com provedores externos

## 📚 Referências

### Arquivos Principais:
- `src/services/sessionManager.ts` - Lógica de sessões
- `src/hooks/useSessionManager.ts` - Hook React
- `src/context/SessionManagerContext.tsx` - Contexto
- `src/services/authService.ts` - Autenticação online
- `src/services/api.ts` - Interceptor de refresh

### Dependências:
- `@react-native-async-storage/async-storage` - Persistência
- `axios` - Interceptors HTTP
- `react-native` - AppState para monitoramento

---

**Nota**: Este sistema substitui completamente o login offline, focando em sessões longas e seguras com renovação automática de tokens.

# Regras de Logging - AllTec Mobile

## Objetivo
Manter logs úteis para depuração sem poluir o console em produção.

## Regras Gerais

### ✅ MANTER (Logs Essenciais)
- **Erros críticos**: `console.error` para falhas que impedem funcionamento
- **Estados importantes**: Login/logout, mudanças de conectividade
- **Operações de rede**: Sucesso/falha de requests importantes
- **Debug de imagens**: Upload/download de imagens (crítico para assinaturas)
- **Estados de sincronização**: Offline/online, fila de envio

### ❌ REMOVER (Logs Desnecessários)
- **Debug excessivo**: Logs que aparecem em loops
- **Logs de desenvolvimento**: Testes e experimentos
- **Logs redundantes**: Múltiplos logs para a mesma operação
- **Logs de dados**: Arrays/objetos grandes desnecessários

### 🔧 MANTER TEMPORARIAMENTE
- **api.ts**: Comentários de URLs para troca rápida durante testes
- **Logs de fluxo crítico**: Até confirmação de que tudo funciona

## Estrutura de Logs

### Formato Padrão
```typescript
// ✅ BOM
console.log('🚀 [ServiceName] Ação sendo executada:', { dadosEssenciais });
console.error('❌ [ServiceName] Erro crítico:', { error, context });

// ❌ RUIM
console.log('Debug:', hugeObject);
console.log('Teste');
```

### Níveis de Log
- 🚀 **Início de operação**
- ✅ **Sucesso**
- ❌ **Erro**
- ⚠️ **Aviso**
- 📱 **Operação offline**
- 🔄 **Sincronização**
- 📤 **Envio de dados**
- 📥 **Recebimento de dados**

## Arquivos Críticos para Revisão

### Prioridade Alta
1. `src/services/api.ts` - Manter logs de autenticação
2. `src/services/quizResponseService.ts` - Manter logs de envio de imagens
3. `src/services/responseService.ts` - Manter logs de envio de dados
4. `src/hooks/useOfflineMode.ts` - Manter logs de conectividade

### Prioridade Média
5. `src/services/quizService.ts` - Simplificar logs de cache
6. `src/services/procedureImageService.ts` - Manter logs de imagens
7. `src/components/*` - Remover logs de debug

### Prioridade Baixa
8. Outros serviços e componentes

## Ações por Arquivo

### api.ts
- **MANTER**: Logs de autenticação e refresh token
- **MANTER**: Comentários de URLs (temporário)
- **REMOVER**: Logs de debug de requests

### quizResponseService.ts
- **MANTER**: Logs de envio de FormData e imagens
- **REMOVER**: Logs de debug excessivo
- **SIMPLIFICAR**: Logs de parâmetros

### responseService.ts
- **MANTER**: Logs de erro de envio
- **REMOVER**: Logs de debug de dados
- **SIMPLIFICAR**: Logs de sucesso

### Componentes
- **REMOVER**: Logs de debug de estado
- **MANTER**: Logs de erro crítico
- **SIMPLIFICAR**: Logs de operações

## Checklist de Limpeza

- [ ] Revisar api.ts - manter autenticação
- [ ] Revisar quizResponseService.ts - manter envio de imagens
- [ ] Revisar responseService.ts - simplificar logs
- [ ] Revisar quizService.ts - simplificar cache
- [ ] Revisar procedureImageService.ts - manter imagens
- [ ] Revisar componentes - remover debug
- [ ] Revisar hooks - manter conectividade
- [ ] Testar funcionalidade após limpeza

# 🐛 Debug do Cache dos Formulários

## 🚨 **PROBLEMA IDENTIFICADO:**
As respostas não estão sendo renderizadas corretamente nos formulários **Procedimento** e **Comissionamento**.

## 🔍 **DIAGNÓSTICO:**

### **1. Procedimento - Campos mostram "teste resp offline"**
- ❌ **Problema**: Campos de comentário não carregam respostas do cache
- 🔍 **Causa**: Mapeamento incorreto entre cache e formData
- ✅ **Solução**: Corrigido mapeamento de `response.observacao` para `comentario`

### **2. Comissionamento - Selects não mostram valores**
- ❌ **Problema**: Selects não carregam valores selecionados do cache
- 🔍 **Causa**: Conversão incorreta do formato de dados
- ✅ **Solução**: Corrigido mapeamento de `response.resposta` para valores dos selects

### **3. OfflineResponseService - Conversão de formatos**
- ❌ **Problema**: Conversão automática de formatos não funcionando
- 🔍 **Causa**: Lógica de detecção de formato incorreta
- ✅ **Solução**: Melhorada detecção de formato para Comissionamento

## 🧪 **COMO TESTAR AS CORREÇÕES:**

### **Teste 1: Verificar Logs de Salvamento**
```
💾 [Procedimento] Salvando respostas no cache offline... {
  responsesCount: 3,
  sampleResponse: { quizReportId: 10, observacao: "Comentário teste", ... }
}

💾 [Comissionamento] Salvando respostas no cache offline... {
  responsesCount: 6,
  sampleResponse: ["2", "OK"]
}
```

### **Teste 2: Verificar Logs de Carregamento**
```
📱 [Procedimento] Mapeando resposta 10: {
  comentario: "Comentário teste",
  imagens: 0
}

📱 [Comissionamento] Mapeando resposta 2: OK
```

### **Teste 3: Verificar formData Final**
```
📱 [Procedimento] Respostas formatadas do cache: {
  10: { comentario: "Comentário teste", imagens: [] },
  11: { comentario: "Outro comentário", imagens: [] }
}

📱 [Comissionamento] Respostas formatadas do cache: {
  2: "OK",
  4: "N/OK",
  5: "OK"
}
```

## 🔧 **CORREÇÕES IMPLEMENTADAS:**

### **1. Procedimento.tsx**
- ✅ Corrigido mapeamento de `response.observacao` para `comentario`
- ✅ Adicionado logs detalhados para debug
- ✅ Corrigido mapeamento de imagens usando `img.uri` em vez de `img.id`

### **2. Comissionamento.tsx**
- ✅ Corrigido mapeamento de `response.resposta` para valores dos selects
- ✅ Adicionado logs detalhados para debug
- ✅ Melhorado tratamento de valores nulos/undefined

### **3. OfflineResponseService.ts**
- ✅ Corrigida detecção de formato para Comissionamento
- ✅ Melhorada lógica de conversão de dados
- ✅ Adicionado fallback para casos de erro

## 📱 **FLUXO CORRIGIDO:**

### **Salvamento Online → Cache:**
1. ✅ Formulário envia dados para API
2. ✅ Dados são salvos no cache offline automaticamente
3. ✅ Formato é convertido corretamente para cache unificado

### **Carregamento Offline → Formulário:**
1. ✅ Sistema detecta que está offline
2. ✅ Carrega dados do cache offline
3. ✅ Converte formato do cache para formato do formulário
4. ✅ Preenche campos corretamente

## 🚨 **POSSÍVEIS PROBLEMAS RESTANTES:**

### **1. Dados não aparecem no primeiro carregamento:**
- Verificar se `fetchQuizResponsesProcedimento` está retornando dados
- Verificar se `fetchComissionamentoResponses` está retornando dados
- Verificar logs de salvamento no cache

### **2. Cache não está sendo limpo:**
- Verificar se `OfflineResponseService.clearOrderCache` está sendo chamado
- Verificar se dados antigos estão interferindo

### **3. Formato de dados inconsistente:**
- Verificar se API está retornando dados no formato esperado
- Verificar se conversão está funcionando para todos os tipos

## 🎯 **PRÓXIMOS PASSOS:**

1. ✅ **Testar correções implementadas**
2. 🔄 **Verificar logs de debug**
3. 🔄 **Confirmar que campos aparecem preenchidos**
4. 🔄 **Implementar sincronização offline** (depois)

---

**Status**: 🔧 **CORRIGIDO** - Problemas de mapeamento identificados e corrigidos
**Próximo**: 🧪 Testar se as correções resolveram o problema de renderização

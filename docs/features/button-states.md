# 🔘 Sistema de Estados de Botões

## 📋 Visão Geral

Este sistema implementa estados visuais claros para botões de envio, proporcionando feedback imediato ao usuário sobre o status das operações.

## 🏗️ Arquitetura

### **Estados do Botão:**
```
🔘 "Enviar" (Estado Inicial)
        ↓
🔄 "Enviando..." (Durante Envio)
        ↓
✅ "Enviado" (Após Sucesso)
```

## 🔧 Componentes Principais

### **1. Estados de Controle**

#### **Estados de Envio**
```typescript
// Estados para controlar envios
const [submittedItems, setSubmittedItems] = useState<number[]>([]);
const [sendingItems, setSendingItems] = useState<number[]>([]);
```

#### **Função de Validação**
```typescript
// Verificar se um item pode ser enviado
const canSubmitItem = (itemId: number): boolean => {
  return !submittedItems.includes(itemId) && 
         !sendingItems.includes(itemId);
};
```

### **2. Componente de Botão**

```typescript
// Botão com estados visuais
<TouchableOpacity
  style={[
    styles.submitButton,
    !canSubmitItem(itemId) && styles.submitButtonDisabled
  ]}
  onPress={() => handleSubmit(itemId)}
  disabled={!canSubmitItem(itemId)}
>
  <Text style={[
    styles.submitButtonText,
    !canSubmitItem(itemId) && styles.submitButtonTextDisabled
  ]}>
    {sendingItems.includes(itemId) 
      ? 'Enviando...' 
      : submittedItems.includes(itemId) 
        ? 'Enviado' 
        : 'Enviar'
    }
  </Text>
</TouchableOpacity>
```

## 📊 Estados Visuais

### **1. Estado "Enviar"** 🔘
- **Texto**: "Enviar"
- **Cor**: Laranja (`#d7711e`)
- **Status**: Habilitado
- **Ação**: Pode clicar

### **2. Estado "Enviando..."** 🔄
- **Texto**: "Enviando..."
- **Cor**: Cinza (`#ccc`)
- **Status**: Desabilitado
- **Ação**: Não pode clicar

### **3. Estado "Enviado"** ✅
- **Texto**: "Enviado"
- **Cor**: Cinza (`#ccc`)
- **Status**: Desabilitado
- **Ação**: Não pode clicar

## 🎯 Implementação por Componente

### **FormularioOrdem**

#### **Estados**
```typescript
const [submittedItems, setSubmittedItems] = useState<number[]>([]);
const [sendingItems, setSendingItems] = useState<number[]>([]);
```

#### **Função de Envio**
```typescript
const handleSubmit = async (subItemId: number) => {
  // Verificar se já foi enviado
  if (submittedItems.includes(subItemId)) {
    return;
  }

  try {
    // Marcar como enviando
    setSendingItems(prev => [...prev, subItemId]);

    // Preparar dados
    const resposta = prepareResponseData(subItemId);
    if (!resposta) return;

    // Enviar dados
    if (!isOnline) {
      await saveResponseOffline(resposta);
      setSendingItems(prev => prev.filter(id => id !== subItemId));
      setSubmittedItems(prev => [...prev, subItemId]);
      return;
    }

    await submitQuizResponse(/* ... */);
    
    // Marcar como enviado
    setSendingItems(prev => prev.filter(id => id !== subItemId));
    setSubmittedItems(prev => [...prev, subItemId]);
    
  } catch (error) {
    // Remover do estado de enviando em caso de erro
    setSendingItems(prev => prev.filter(id => id !== subItemId));
  }
};
```

#### **Renderização do Botão**
```typescript
<TouchableOpacity
  style={[
    styles.submitButton,
    !canSubmitItem(subItem.id) && styles.submitButtonDisabled
  ]}
  onPress={() => handleSubmit(subItem.id)}
  disabled={!canSubmitItem(subItem.id)}
>
  <Text style={[
    styles.submitButtonText,
    !canSubmitItem(subItem.id) && styles.submitButtonTextDisabled
  ]}>
    {sendingItems.includes(subItem.id) 
      ? 'Enviando...' 
      : submittedItems.includes(subItem.id) 
        ? 'Enviado' 
        : 'Enviar'
    }
  </Text>
</TouchableOpacity>
```

### **Procedimento**

#### **Estados**
```typescript
const [submittedSections, setSubmittedSections] = useState<number[]>([]);
const [sendingSections, setSendingSections] = useState<number[]>([]);
```

#### **Função de Envio**
```typescript
const handleSectionSubmit = async (parentId: number) => {
  if (submittedSections.includes(parentId)) {
    return;
  }

  try {
    // Marcar como enviando
    setSendingSections(prev => [...prev, parentId]);

    // Preparar e enviar dados
    const respostas = createSectionResponses(parentId);
    
    if (!isOnline) {
      await saveSectionOffline(parentId);
      setSendingSections(prev => prev.filter(id => id !== parentId));
      setSubmittedSections(prev => [...prev, parentId]);
      return;
    }

    // Enviar cada resposta individualmente
    for (const resposta of respostas) {
      await submitQuizResponse(/* ... */);
    }

    // Marcar como enviado
    setSendingSections(prev => prev.filter(id => id !== parentId));
    setSubmittedSections(prev => [...prev, parentId]);
    
  } catch (error) {
    setSendingSections(prev => prev.filter(id => id !== parentId));
  }
};
```

#### **Renderização do Botão**
```typescript
<TouchableOpacity
  style={[
    styles.submitButton,
    !canSubmitSection(parent.id) && styles.submitButtonDisabled
  ]}
  onPress={() => handleSectionSubmit(parent.id)}
  disabled={!canSubmitSection(parent.id)}
>
  <Text style={[
    styles.submitButtonText,
    !canSubmitSection(parent.id) && styles.submitButtonTextDisabled
  ]}>
    {sendingSections.includes(parent.id) 
      ? 'Enviando...' 
      : submittedSections.includes(parent.id) 
        ? 'Enviado' 
        : 'Enviar Respostas'
    }
  </Text>
</TouchableOpacity>
```

### **Comissionamento**

#### **Estados**
```typescript
const [submittedItems, setSubmittedItems] = useState<number[]>([]);
const [sendingItems, setSendingItems] = useState<number[]>([]);
```

#### **Função de Envio**
```typescript
const handleSectionSubmit = async (sectionId: number) => {
  if (submittedItems.includes(sectionId)) {
    return;
  }

  try {
    // Marcar como enviando
    setSendingItems(prev => [...prev, sectionId]);

    // Preparar e enviar dados
    const { sectionResponses } = createSectionResponses(sectionId);
    
    if (!isOnline) {
      await saveSectionOffline(sectionId);
      setSendingItems(prev => prev.filter(id => id !== sectionId));
      setSubmittedItems(prev => [...prev, sectionId]);
      return;
    }

    await enviarRespostasComissionamento(orderServiceId, sectionResponses);
    
    // Marcar como enviado
    setSendingItems(prev => prev.filter(id => id !== sectionId));
    setSubmittedItems(prev => [...prev, sectionId]);
    
  } catch (error) {
    setSendingItems(prev => prev.filter(id => id !== sectionId));
  }
};
```

#### **Renderização do Botão**
```typescript
<TouchableOpacity
  style={[
    styles.submitButton,
    !canSubmitSection(6) && styles.submitButtonDisabled
  ]}
  onPress={() => handleSectionSubmit(6)}
  disabled={!canSubmitSection(6)}
>
  <Text style={[
    styles.submitButtonText,
    !canSubmitSection(6) && styles.submitButtonTextDisabled
  ]}>
    {sendingItems.includes(6) 
      ? 'Enviando...' 
      : submittedItems.includes(6) 
        ? 'Enviado' 
        : 'Enviar Respostas'
    }
  </Text>
</TouchableOpacity>
```

## 🎨 Estilos

### **Estilos Base**
```typescript
const styles = StyleSheet.create({
  submitButton: {
    backgroundColor: '#d7711e',    // Laranja normal
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',       // Cinza desabilitado
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButtonTextDisabled: {
    color: '#666',                 // Texto cinza
  }
});
```

### **Estilos Específicos por Componente**

#### **FormularioOrdem**
```typescript
submitButton: {
  backgroundColor: '#d7711e',
  paddingVertical: 10,
  paddingHorizontal: 20,
  borderRadius: 8,
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 10,
}
```

#### **Procedimento**
```typescript
submitButton: {
  backgroundColor: colors.primary,  // Azul
  paddingVertical: 12,
  paddingHorizontal: 20,
  borderRadius: 8,
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 10,
}
```

#### **Comissionamento**
```typescript
submitButton: {
  backgroundColor: '#d7711e',
  paddingVertical: 12,
  paddingHorizontal: 20,
  borderRadius: 8,
  alignItems: 'center',
  justifyContent: 'center',
}
```

## 🔧 Funcionalidades

### **✅ Prevenção de Cliques Duplos**
- Botão fica desabilitado durante envio
- Estado `sendingItems` controla envios em andamento

### **✅ Feedback Visual Imediato**
- Texto muda para "Enviando..." imediatamente
- Botão fica cinza durante envio

### **✅ Controle de Estado Persistente**
- Itens enviados ficam marcados como "Enviado"
- Não permite reenvio acidental

### **✅ Tratamento de Erros**
- Remove do estado "Enviando" em caso de erro
- Permite nova tentativa de envio

## 🚀 Como Usar

### **1. Implementação Básica**

```typescript
const MyComponent = () => {
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [sendingItems, setSendingItems] = useState<number[]>([]);

  const canSubmitItem = (itemId: number): boolean => {
    return !submittedItems.includes(itemId) && 
           !sendingItems.includes(itemId);
  };

  const handleSubmit = async (itemId: number) => {
    if (submittedItems.includes(itemId)) return;

    try {
      setSendingItems(prev => [...prev, itemId]);
      
      // Lógica de envio
      await submitData(itemId);
      
      setSendingItems(prev => prev.filter(id => id !== itemId));
      setSubmittedItems(prev => [...prev, itemId]);
      
    } catch (error) {
      setSendingItems(prev => prev.filter(id => id !== itemId));
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.submitButton,
        !canSubmitItem(itemId) && styles.submitButtonDisabled
      ]}
      onPress={() => handleSubmit(itemId)}
      disabled={!canSubmitItem(itemId)}
    >
      <Text style={[
        styles.submitButtonText,
        !canSubmitItem(itemId) && styles.submitButtonTextDisabled
      ]}>
        {sendingItems.includes(itemId) 
          ? 'Enviando...' 
          : submittedItems.includes(itemId) 
            ? 'Enviado' 
            : 'Enviar'
        }
      </Text>
    </TouchableOpacity>
  );
};
```

### **2. Hook Personalizado**

```typescript
// src/hooks/useButtonStates.ts
export const useButtonStates = () => {
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [sendingItems, setSendingItems] = useState<number[]>([]);

  const canSubmitItem = (itemId: number): boolean => {
    return !submittedItems.includes(itemId) && 
           !sendingItems.includes(itemId);
  };

  const markAsSending = (itemId: number) => {
    setSendingItems(prev => [...prev, itemId]);
  };

  const markAsSubmitted = (itemId: number) => {
    setSendingItems(prev => prev.filter(id => id !== itemId));
    setSubmittedItems(prev => [...prev, itemId]);
  };

  const markAsError = (itemId: number) => {
    setSendingItems(prev => prev.filter(id => id !== itemId));
  };

  return {
    submittedItems,
    sendingItems,
    canSubmitItem,
    markAsSending,
    markAsSubmitted,
    markAsError
  };
};
```

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **1. Botão não desabilita**
```typescript
// Verificar função canSubmitItem
console.log('Can submit:', canSubmitItem(itemId));
console.log('Submitted items:', submittedItems);
console.log('Sending items:', sendingItems);
```

#### **2. Estado não atualiza**
```typescript
// Verificar se está usando o estado correto
const [submittedItems, setSubmittedItems] = useState<number[]>([]);
const [sendingItems, setSendingItems] = useState<number[]>([]);
```

#### **3. Texto não muda**
```typescript
// Verificar lógica de renderização do texto
{sendingItems.includes(itemId) 
  ? 'Enviando...' 
  : submittedItems.includes(itemId) 
    ? 'Enviado' 
    : 'Enviar'
}
```

## 🔮 Roadmap

### **Próximas Funcionalidades**
- **Progress Bar**: Barra de progresso durante envio
- **Retry Button**: Botão de tentar novamente em caso de erro
- **Batch Operations**: Operações em lote com estados individuais
- **Animation**: Animações suaves entre estados

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

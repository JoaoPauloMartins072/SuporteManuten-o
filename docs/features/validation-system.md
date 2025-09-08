# ✅ Sistema de Validação

## 📋 Visão Geral

Este sistema implementa validações robustas para formulários, garantindo que os usuários preencham todos os campos obrigatórios antes de enviar os dados.

## 🏗️ Arquitetura

### **Fluxo de Validação:**
```
📝 Preenchimento do Formulário
        ↓
🔍 Validação em Tempo Real
        ↓
⚠️ Exibição de Mensagens
        ↓
🔒 Bloqueio de Envio
        ↓
✅ Liberação para Envio
```

## 🔧 Componentes Principais

### **1. Funções de Validação**

#### **Validação por Item (FormularioOrdem)**
```typescript
const isItemValid = (itemId: number): boolean => {
  const itemData = formData[itemId];
  if (!itemData) return false;
  
  const hasComment = itemData.text && itemData.text.trim() !== '';
  const hasImages = formImagesBase64[itemId] && formImagesBase64[itemId].length > 0;
  
  return hasComment || hasImages;
};
```

#### **Validação por Seção (Procedimento)**
```typescript
const isSectionValid = (parentId: number): boolean => {
  if (!resultado) return false;
  
  const sectionItems = resultado.items.filter((item) => item.idPai === parentId);
  
  if (sectionItems.length === 0) return false;
  
  // Verificar se todos os itens têm pelo menos uma resposta (foto OU comentário)
  return sectionItems.every(item => {
    const formItem = formData[item.id];
    const hasComment = formItem?.comentario && formItem.comentario.trim() !== '';
    const hasImages = formItem?.imagens && formItem.imagens.length > 0;
    
    return hasComment || hasImages;
  });
};
```

### **2. Componente de Mensagem de Validação**

```typescript
// src/components/common/ValidationMessage.tsx
interface ValidationMessageProps {
  message: string;
  type?: 'error' | 'warning' | 'info';
  visible: boolean;
}

export const ValidationMessage: React.FC<ValidationMessageProps> = ({
  message,
  type = 'warning',
  visible
}) => {
  if (!visible) return null;

  return (
    <View style={styles[`${type}Message`]}>
      <Text style={styles[`${type}Text`]}>
        {message}
      </Text>
    </View>
  );
};
```

## 📊 Regras de Validação

### **1. FormularioOrdem**
- **Cada item** deve ter **foto OU comentário**
- **Validação independente** por item
- **Mensagem**: "⚠️ Foto ou Comentário são obrigatórios"

### **2. Procedimento**
- **Cada pergunta** deve ter **foto OU comentário**
- **Todas as perguntas** da seção devem ser válidas
- **Mensagem**: "⚠️ Foto ou Comentário são obrigatórios para cada pergunta"

### **3. Comissionamento**
- **Validação por seção** (Documentações e S-Net)
- **Cada seção** deve ter respostas válidas
- **Mensagem**: Não implementada (usa botões desabilitados)

## 🎯 Estados de Validação

### **1. Estado "Válido"** ✅
- **Mensagem**: Não aparece
- **Botão**: Habilitado e funcional
- **Cor**: Normal (laranja/azul)

### **2. Estado "Inválido"** ⚠️
- **Mensagem**: Aparece com aviso amarelo
- **Botão**: Desabilitado
- **Cor**: Cinza (desabilitado)

### **3. Estado "Enviado"** ✅
- **Mensagem**: Não aparece (já foi enviado)
- **Botão**: Desabilitado com texto "Enviado"
- **Cor**: Cinza (desabilitado)

## 🚀 Como Usar

### **1. Validação Básica**

```typescript
const MyComponent = () => {
  const [formData, setFormData] = useState({});
  const [images, setImages] = useState({});

  // Função de validação
  const isItemValid = (itemId: number): boolean => {
    const itemData = formData[itemId];
    if (!itemData) return false;
    
    const hasComment = itemData.text && itemData.text.trim() !== '';
    const hasImages = images[itemId] && images[itemId].length > 0;
    
    return hasComment || hasImages;
  };

  // Função para verificar se pode enviar
  const canSubmitItem = (itemId: number): boolean => {
    return isItemValid(itemId) && 
           !submittedItems.includes(itemId) && 
           !sendingItems.includes(itemId);
  };

  return (
    <View>
      {/* Mensagem de validação */}
      {!isItemValid(itemId) && !submittedItems.includes(itemId) && (
        <ValidationMessage
          message="⚠️ Foto ou Comentário são obrigatórios"
          type="warning"
          visible={true}
        />
      )}

      {/* Botão de envio */}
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
    </View>
  );
};
```

### **2. Validação por Seção**

```typescript
const MySectionComponent = () => {
  const [formData, setFormData] = useState({});
  const [submittedSections, setSubmittedSections] = useState([]);

  // Validação da seção inteira
  const isSectionValid = (parentId: number): boolean => {
    const sectionItems = items.filter(item => item.idPai === parentId);
    
    return sectionItems.every(item => {
      const formItem = formData[item.id];
      const hasComment = formItem?.comentario && formItem.comentario.trim() !== '';
      const hasImages = formItem?.imagens && formItem.imagens.length > 0;
      
      return hasComment || hasImages;
    });
  };

  return (
    <View>
      {/* Mensagem de validação da seção */}
      {!isSectionValid(parentId) && !submittedSections.includes(parentId) && (
        <ValidationMessage
          message="⚠️ Foto ou Comentário são obrigatórios para cada pergunta"
          type="warning"
          visible={true}
        />
      )}

      {/* Botão de envio da seção */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          !isSectionValid(parentId) && styles.submitButtonDisabled
        ]}
        onPress={() => handleSectionSubmit(parentId)}
        disabled={!isSectionValid(parentId)}
      >
        <Text>Enviar Respostas</Text>
      </TouchableOpacity>
    </View>
  );
};
```

## 🎨 Estilos de Validação

### **Mensagem de Validação**
```typescript
const styles = StyleSheet.create({
  validationMessage: {
    backgroundColor: '#fff3cd',    // Fundo amarelo claro
    borderColor: '#ffeaa7',        // Borda amarela
    borderWidth: 1,                // Espessura da borda
    borderRadius: 5,               // Cantos arredondados
    padding: 10,                   // Espaçamento interno
    marginTop: 10,                 // Margem superior
  },
  validationText: {
    color: '#856404',              // Texto marrom escuro
    fontSize: 14,                  // Tamanho da fonte
    textAlign: 'center',           // Centralizado
    fontWeight: '500',             // Peso da fonte
  },
  // Estilos para diferentes tipos
  errorMessage: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  errorText: {
    color: '#721c24',
  },
  infoMessage: {
    backgroundColor: '#d1ecf1',
    borderColor: '#bee5eb',
  },
  infoText: {
    color: '#0c5460',
  }
});
```

### **Botões de Validação**
```typescript
const buttonStyles = StyleSheet.create({
  submitButton: {
    backgroundColor: '#d7711e',    // Laranja normal
    paddingVertical: 10,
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

## 🔧 Configuração Avançada

### **Regras de Validação Customizáveis**
```typescript
interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean;
}

const validationRules: Record<string, ValidationRule> = {
  comment: {
    required: true,
    minLength: 1,
    maxLength: 1000
  },
  images: {
    required: false,
    custom: (images) => images && images.length > 0
  }
};
```

### **Validação Condicional**
```typescript
const isConditionallyValid = (itemId: number, condition: boolean): boolean => {
  if (!condition) return true; // Não validar se condição não for atendida
  
  return isItemValid(itemId);
};
```

## 📱 Implementação nos Componentes

### **FormularioOrdem**
```typescript
// Validação por item
const isItemValid = (itemId: number): boolean => {
  const itemData = formData[itemId];
  if (!itemData) return false;
  
  const hasComment = itemData.text && itemData.text.trim() !== '';
  const hasImages = formImagesBase64[itemId] && formImagesBase64[itemId].length > 0;
  
  return hasComment || hasImages;
};

// Renderização da mensagem
{!isItemValid(subItem.id) && !submittedItems.includes(subItem.id) && (
  <View style={styles.validationMessage}>
    <Text style={styles.validationText}>
      ⚠️ Foto ou Comentário são obrigatórios
    </Text>
  </View>
)}
```

### **Procedimento**
```typescript
// Validação por seção
const isSectionValid = (parentId: number): boolean => {
  const sectionItems = resultado.items.filter((item) => item.idPai === parentId);
  
  return sectionItems.every(item => {
    const formItem = formData[item.id];
    const hasComment = formItem?.comentario && formItem.comentario.trim() !== '';
    const hasImages = formItem?.imagens && formItem.imagens.length > 0;
    
    return hasComment || hasImages;
  });
};

// Renderização da mensagem
{!isSectionValid(parent.id) && !submittedSections.includes(parent.id) && (
  <View style={styles.validationMessage}>
    <Text style={styles.validationText}>
      ⚠️ Foto ou Comentário são obrigatórios para cada pergunta
    </Text>
  </View>
)}
```

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **1. Validação não funciona**
```typescript
// Verificar se os dados estão sendo atualizados
console.log('FormData:', formData);
console.log('Images:', images);
console.log('IsValid:', isItemValid(itemId));
```

#### **2. Mensagem não aparece**
```typescript
// Verificar condições da mensagem
const shouldShowMessage = !isItemValid(itemId) && !submittedItems.includes(itemId);
console.log('Should show message:', shouldShowMessage);
```

#### **3. Botão não desabilita**
```typescript
// Verificar função canSubmitItem
const canSubmit = canSubmitItem(itemId);
console.log('Can submit:', canSubmit);
```

## 🔮 Roadmap

### **Próximas Funcionalidades**
- **Validação em Tempo Real**: Validação enquanto o usuário digita
- **Validação Customizada**: Regras específicas por tipo de campo
- **Validação de Imagem**: Validação de qualidade e tamanho
- **Validação de Assinatura**: Validação específica para assinaturas

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

# 🧩 Arquitetura de Componentes

## 📋 Visão Geral

Este documento descreve a arquitetura e organização dos componentes do sistema AllTec Mobile, seguindo princípios de design modular e reutilização.

## 🏗️ Estrutura de Componentes

### **Hierarquia de Componentes:**
```
src/components/
├── common/                  # Componentes comuns
│   ├── Select.tsx          # Select unificado
│   ├── CustomScrollView.tsx # ScrollView customizado
│   └── README.md           # Documentação
├── mobile/                  # Componentes específicos mobile
│   └── DatePickerMobile.tsx # DatePicker mobile
├── web/                     # Componentes específicos web
│   └── DatePickerWeb.tsx   # DatePicker web
├── conditional/             # Componentes condicionais
│   ├── DatePicker.tsx      # DatePicker responsivo
│   ├── ResponsiveNavigation.tsx # Navegação responsiva
│   └── TestSuite.tsx       # Suite de testes
├── Assinatura/              # Componentes de assinatura
│   ├── Assinatura.tsx      # Componente principal
│   ├── CapturaAssinatura.tsx # Captura de assinatura
│   ├── DadosCliente.tsx    # Dados do cliente
│   ├── FechamentoOS.tsx    # Fechamento da OS
│   └── ModalAssinatura.tsx # Modal de assinatura
├── FormularioOrdem.tsx      # Formulário principal
├── Procedimento.tsx         # Procedimentos
├── Comissionamento.tsx      # Comissionamento
├── ImageUploader.tsx        # Upload de imagens
├── Camera.tsx               # Componente de câmera
├── OfflineStatusBar.tsx     # Barra de status offline
├── OfflineDownloadInfo.tsx  # Info de download
├── LoggingControlPanel.tsx  # Painel de logs
└── Select.tsx               # Select básico
```

## 🎯 Princípios de Design

### **1. Separação por Responsabilidade**
- **UI Components**: Componentes de interface pura
- **Business Components**: Componentes com lógica de negócio
- **Layout Components**: Componentes de layout e estrutura

### **2. Reutilização**
- **Componentes Comuns**: Usados em múltiplos contextos
- **Hooks Customizados**: Lógica reutilizável
- **Padrões Consistentes**: Estilos e comportamentos padronizados

### **3. Responsividade**
- **Mobile-First**: Design otimizado para mobile
- **Web Compatibility**: Funciona em React Native Web
- **Adaptive UI**: Interface que se adapta ao dispositivo

## 🔧 Componentes Principais

### **1. FormularioOrdem**

#### **Responsabilidades:**
- Renderizar perguntas do formulário
- Gerenciar upload de imagens
- Validar dados de entrada
- Enviar respostas para API

#### **Props:**
```typescript
interface FormularioOrdemProps {
  orderServiceId: number;
}
```

#### **Estados:**
```typescript
const [resultado, setResultado] = useState<FormularioOrdemData>();
const [formData, setFormData] = useState<Record<number, FormData>>();
const [submittedItems, setSubmittedItems] = useState<number[]>();
const [sendingItems, setSendingItems] = useState<number[]>();
const [formImagesBase64, setFormImagesBase64] = useState<Record<number, ImageBase64Data[]>>();
```

#### **Hooks Utilizados:**
- `useOfflineData`: Dados offline
- `useImageBase64`: Conversão de imagens
- `useOfflineMode`: Modo offline

### **2. Procedimento**

#### **Responsabilidades:**
- Renderizar perguntas por seção
- Gerenciar upload de imagens
- Validar seções completas
- Enviar respostas por seção

#### **Props:**
```typescript
interface ProcedimentoProps {
  orderServiceId: number;
}
```

#### **Estados:**
```typescript
const [resultado, setResultado] = useState<ProcedimentoData>();
const [formData, setFormData] = useState<Record<number, FormData>>();
const [submittedSections, setSubmittedSections] = useState<number[]>();
const [sendingSections, setSendingSections] = useState<number[]>();
const [procedimentoImagesBase64, setProcedimentoImagesBase64] = useState<Record<number, ImageBase64Data[]>>();
```

#### **Hooks Utilizados:**
- `useOfflineData`: Dados offline
- `useImageBase64`: Conversão de imagens
- `useCacheSync`: Sincronização de cache

### **3. Comissionamento**

#### **Responsabilidades:**
- Renderizar perguntas de comissionamento
- Gerenciar seleções de resposta
- Validar seções completas
- Enviar respostas para API

#### **Props:**
```typescript
interface ComissionamentoProps {
  orderServiceId: number;
}
```

#### **Estados:**
```typescript
const [resultado, setResultado] = useState<ComissionamentoData>();
const [formData, setFormData] = useState<Record<number, string>>();
const [submittedItems, setSubmittedItems] = useState<number[]>();
const [sendingItems, setSendingItems] = useState<number[]>();
```

#### **Hooks Utilizados:**
- `useOfflineData`: Dados offline
- `useOfflineMode`: Modo offline
- `useCacheSync`: Sincronização de cache

## 🎨 Componentes de UI

### **1. Select**

#### **Responsabilidades:**
- Renderizar lista de opções
- Gerenciar seleção
- Suporte a web e mobile

#### **Props:**
```typescript
interface SelectProps {
  value: string | null;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
  placeholder?: string;
  disabled?: boolean;
}
```

#### **Uso:**
```typescript
<Select
  value={selectedValue}
  onChange={handleChange}
  options={[
    { label: 'Selecione...', value: '' },
    { label: 'OK', value: 'OK' },
    { label: 'N/OK', value: 'N/OK' }
  ]}
  placeholder="Selecione uma opção"
/>
```

### **2. ImageUploader**

#### **Responsabilidades:**
- Exibir imagens carregadas
- Gerenciar upload de novas imagens
- Permitir exclusão de imagens
- Suporte a múltiplas imagens

#### **Props:**
```typescript
interface ImageUploaderProps {
  imagensUris: string[];
  onUpload: (imageUri: string) => void;
  onDelete: (imageUri: string) => void;
  maxImages?: number;
  disabled?: boolean;
}
```

#### **Uso:**
```typescript
<ImageUploader
  imagensUris={imageUris}
  onUpload={handleImageUpload}
  onDelete={handleImageDelete}
  maxImages={5}
/>
```

### **3. OfflineStatusBar**

#### **Responsabilidades:**
- Mostrar status de conectividade
- Indicar modo offline
- Exibir informações de sincronização

#### **Props:**
```typescript
interface OfflineStatusBarProps {
  isOnline: boolean;
  syncStatus: 'idle' | 'syncing' | 'error';
  lastSync?: Date;
}
```

#### **Uso:**
```typescript
<OfflineStatusBar
  isOnline={isOnline}
  syncStatus={syncStatus}
  lastSync={lastSync}
/>
```

## 🔄 Padrões de Comunicação

### **1. Props Down, Events Up**
```typescript
// Pai passa dados para filho
<ChildComponent data={data} onAction={handleAction} />

// Filho chama callback do pai
const ChildComponent = ({ data, onAction }) => {
  const handleClick = () => {
    onAction(data);
  };
  
  return <Button onPress={handleClick} />;
};
```

### **2. Context para Estado Global**
```typescript
// Context para dados compartilhados
const DataContext = createContext();

// Provider no componente pai
<DataContext.Provider value={data}>
  <ChildComponent />
</DataContext.Provider>

// Hook para usar context
const useData = () => useContext(DataContext);
```

### **3. Hooks Customizados**
```typescript
// Hook para lógica reutilizável
const useFormValidation = (rules) => {
  const [errors, setErrors] = useState({});
  
  const validate = (data) => {
    // Lógica de validação
  };
  
  return { errors, validate };
};
```

## 🎯 Padrões de Estilo

### **1. StyleSheet.create**
```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  button: {
    backgroundColor: '#d7711e',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
});
```

### **2. Estilos Condicionais**
```typescript
const buttonStyle = [
  styles.button,
  isDisabled && styles.buttonDisabled,
  isPressed && styles.buttonPressed,
];
```

### **3. Tema Centralizado**
```typescript
// assets/theme.js
export const colors = {
  primary: '#d7711e',
  secondary: '#2196F3',
  success: '#4caf50',
  warning: '#ff9800',
  error: '#f44336',
};

// Uso nos componentes
import { colors } from '../assets/theme';
const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
  },
});
```

## 🔧 Hooks Customizados

### **1. useOfflineData**
```typescript
const useOfflineData = (orderServiceId: number) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAvailable, setIsAvailable] = useState(false);
  
  // Lógica de carregamento offline
  
  return { data, isLoading, isAvailable };
};
```

### **2. useImageBase64**
```typescript
const useImageBase64 = () => {
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState(null);
  
  const convertToBase64 = async (uri: string) => {
    // Lógica de conversão
  };
  
  return { convertToBase64, converting, error };
};
```

### **3. useFormValidation**
```typescript
const useFormValidation = (rules: ValidationRules) => {
  const [errors, setErrors] = useState({});
  
  const validate = (data: any) => {
    // Lógica de validação
  };
  
  return { errors, validate };
};
```

## 📱 Responsividade

### **1. Detecção de Plataforma**
```typescript
import { Platform } from 'react-native';

const MyComponent = () => {
  if (Platform.OS === 'web') {
    return <WebVersion />;
  }
  
  return <MobileVersion />;
};
```

### **2. Hook usePlatform**
```typescript
const usePlatform = () => {
  const [platform, setPlatform] = useState(getPlatformConfig());
  
  return {
    isMobile: platform.isMobile,
    isWeb: platform.isWeb,
    shouldUseMobileUI: () => platform.isMobile,
  };
};
```

### **3. Componentes Condicionais**
```typescript
const ResponsiveComponent = () => {
  const { isMobile } = usePlatform();
  
  return (
    <View>
      {isMobile ? (
        <MobileLayout />
      ) : (
        <WebLayout />
      )}
    </View>
  );
};
```

## 🚀 Boas Práticas

### **1. Nomenclatura**
- **Componentes**: PascalCase (ex: `FormularioOrdem`)
- **Props**: camelCase (ex: `orderServiceId`)
- **Estados**: camelCase (ex: `formData`)
- **Funções**: camelCase (ex: `handleSubmit`)

### **2. Estrutura de Arquivos**
- **Um componente por arquivo**
- **Props e interfaces no mesmo arquivo**
- **Estilos no final do arquivo**
- **Hooks customizados em arquivos separados**

### **3. Performance**
- **useMemo** para cálculos pesados
- **useCallback** para funções passadas como props
- **React.memo** para componentes puros
- **Lazy loading** para componentes grandes

### **4. Acessibilidade**
- **Prop `accessibilityLabel`** para elementos interativos
- **Prop `accessibilityHint`** para dicas
- **Prop `accessibilityRole`** para semântica
- **Testes de acessibilidade** com screen readers

## 🔮 Roadmap

### **Próximas Melhorias**
- **Storybook**: Documentação interativa de componentes
- **Testes Unitários**: Cobertura completa de testes
- **Design System**: Sistema de design consistente
- **Micro-interações**: Animações e transições suaves

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0

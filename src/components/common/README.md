# Estrutura de Componentes

## 📁 Organização por Plataforma

### `common/` - Componentes que funcionam em ambas plataformas
- Componentes básicos (Text, View, Button, etc.)
- Componentes de layout (Container, Grid, etc.)
- Componentes de navegação (TabBar, etc.)

### `mobile/` - Componentes específicos para React Native
- DatePicker nativo
- Picker nativo
- Componentes com gestos touch

### `web/` - Componentes específicos para React Native Web
- DatePicker HTML5
- Select HTML5
- Componentes com mouse/keyboard

### `conditional/` - Componentes que escolhem automaticamente
- DatePicker híbrido
- Select/Picker híbrido
- Navegação responsiva

## 🔧 Como Usar

```typescript
import { usePlatform } from '../../hooks/usePlatform';

const MyComponent = () => {
  const { isMobile, isWeb, shouldUseMobileUI } = usePlatform();
  
  if (shouldUseMobileUI()) {
    return <MobileVersion />;
  }
  
  return <WebVersion />;
};
```

## 📱 Responsividade

```typescript
import { useResponsive } from '../../hooks/useResponsive';

const ResponsiveComponent = () => {
  const { isMobile, isDesktop, getResponsiveValue } = useResponsive();
  
  const fontSize = getResponsiveValue(14, 16, 18);
  
  return <Text style={{ fontSize }}>Texto responsivo</Text>;
};
```

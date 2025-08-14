# Sistema de Componentes Reutilizables

Este sistema de componentes está diseñado para ser completamente configurable a través de temas, permitiendo cambiar fácilmente los colores y estilos de toda la aplicación según las necesidades del cliente.

## Características

- **Temas configurables**: Cambio fácil de colores primarios, secundarios y de estado
- **Componentes consistentes**: Todos los componentes siguen el mismo sistema de diseño
- **Tipografía unificada**: Sistema de fuentes y tamaños coherente
- **Responsive**: Todos los componentes se adaptan a diferentes tamaños de pantalla
- **Accesible**: Componentes con soporte para lectores de pantalla y navegación por teclado

## Componentes Disponibles

### MTSButton
Botón reutilizable con múltiples variantes y tamaños.

```tsx
import { MTSButton } from '@/components';

// Variantes disponibles
<MTSButton variant="primary">Botón Primario</MTSButton>
<MTSButton variant="secondary">Botón Secundario</MTSButton>
<MTSButton variant="outline">Botón Outline</MTSButton>
<MTSButton variant="ghost">Botón Ghost</MTSButton>
<MTSButton variant="danger">Botón Peligro</MTSButton>
<MTSButton variant="success">Botón Éxito</MTSButton>

// Tamaños disponibles
<MTSButton size="small">Pequeño</MTSButton>
<MTSButton size="medium">Mediano</MTSButton>
<MTSButton size="large">Grande</MTSButton>

// Estados especiales
<MTSButton disabled>Deshabilitado</MTSButton>
<MTSButton loading>Cargando</MTSButton>
<MTSButton fullWidth>Ancho Completo</MTSButton>
```

### MTSInput
Campo de entrada con soporte para diferentes tipos y estados.

```tsx
import { MTSInput } from '@/components';

// Uso básico
<MTSInput
  label="Nombre"
  placeholder="Ingresa tu nombre"
  value={value}
  onChange={handleChange}
  fullWidth
/>

// Con validación
<MTSInput
  label="Email"
  type="email"
  error={hasError}
  helperText="Mensaje de error"
  required
  fullWidth
/>

// Estados
<MTSInput disabled placeholder="Campo deshabilitado" />
<MTSInput readOnly placeholder="Solo lectura" />
```

### MTSCard
Contenedor de tarjetas con diferentes variantes.

```tsx
import { MTSCard, MTSCardHeader, MTSCardContent, MTSCardActions } from '@/components';

<MTSCard variant="elevated" hoverable>
  <MTSCardHeader>
    <h3>Título de la Tarjeta</h3>
  </MTSCardHeader>
  <MTSCardContent>
    <p>Contenido de la tarjeta</p>
  </MTSCardContent>
  <MTSCardActions align="space-between">
    <MTSButton variant="ghost">Cancelar</MTSButton>
    <MTSButton variant="primary">Guardar</MTSButton>
  </MTSCardActions>
</MTSCard>

// Variantes disponibles: default, elevated, outlined, filled
// Padding: none, small, medium, large
```

### MTSBadge
Etiquetas para mostrar estados o categorías.

```tsx
import { MTSBadge } from '@/components';

// Variantes
<MTSBadge variant="primary">Primario</MTSBadge>
<MTSBadge variant="success">Éxito</MTSBadge>
<MTSBadge variant="warning">Advertencia</MTSBadge>
<MTSBadge variant="error">Error</MTSBadge>

// Tamaños
<MTSBadge size="small">Pequeño</MTSBadge>
<MTSBadge size="medium">Mediano</MTSBadge>
<MTSBadge size="large">Grande</MTSBadge>

// Formas
<MTSBadge>Redondeado</MTSBadge>
<MTSBadge rounded>Circular</MTSBadge>
```

### ThemeSelector
Selector visual para cambiar entre temas.

```tsx
import { ThemeSelector } from '@/components';

<ThemeSelector showLabels={true} />
```

## Sistema de Temas

### Temas Predefinidos

1. **Default (Azul)**: Tema por defecto con colores azules
2. **Green (Verde)**: Tema con colores verdes
3. **Purple (Púrpura)**: Tema con colores púrpura

### Crear Temas Personalizados

```tsx
import { useTheme } from '@/theme/ThemeContext';

const { createCustomTheme } = useTheme();

// Crear tema personalizado
createCustomTheme(
  {
    primary: {
      main: '#FF6B35',
      light: '#FF8A65',
      dark: '#E64A19',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#4ECDC4',
      light: '#80CBC4',
      dark: '#00838F',
      contrastText: '#FFFFFF',
    },
  },
  {
    fontFamily: '"Poppins", sans-serif',
  },
  {
    button: {
      borderRadius: '0.5rem',
    },
  }
);
```

### Estructura del Tema

```tsx
interface Theme {
  palette: {
    primary: { main, light, dark, contrastText }
    secondary: { main, light, dark, contrastText }
    background: { default, paper, card }
    text: { primary, secondary, disabled }
    error: { main, light, dark }
    success: { main, light, dark }
    warning: { main, light, dark }
    info: { main, light, dark }
    grey: { 50, 100, 200, 300, 400, 500, 600, 700, 800, 900 }
  }
  typography: {
    fontFamily: string
    fontSize: { xs, sm, base, lg, xl, '2xl', '3xl', '4xl' }
    fontWeight: { light, normal, medium, semibold, bold }
    lineHeight: { tight, normal, relaxed }
  }
  components: {
    button: { borderRadius, padding, fontSize, minHeight }
    card: { borderRadius, padding, boxShadow, border }
    input: { borderRadius, padding, borderWidth, fontSize, minHeight }
    spacing: { xs, sm, md, lg, xl, '2xl' }
  }
}
```

## Configuración

### 1. Configurar el ThemeProvider

```tsx
import { ThemeProvider } from '@/theme/ThemeContext';

function App() {
  return (
    <ThemeProvider initialTheme={defaultTheme}>
      {/* Tu aplicación */}
    </ThemeProvider>
  );
}
```

### 2. Usar el Hook useTheme

```tsx
import { useTheme } from '@/theme/ThemeContext';

function MyComponent() {
  const { theme, setThemeByName, createCustomTheme } = useTheme();
  
  // Cambiar a tema predefinido
  setThemeByName('green');
  
  // Crear tema personalizado
  createCustomTheme(customPalette);
  
  return <div>Mi componente</div>;
}
```

## Página de Demostración

Visita `/components-demo` para ver todos los componentes en acción y probar diferentes temas.

## Mejores Prácticas

1. **Usar siempre los componentes del tema**: No crear estilos inline que no usen el sistema de temas
2. **Mantener consistencia**: Usar las variantes y tamaños predefinidos
3. **Accesibilidad**: Siempre incluir labels y textos descriptivos
4. **Responsive**: Usar las clases de Tailwind para responsive design
5. **Performance**: Los componentes están optimizados para evitar re-renders innecesarios

## Extensibilidad

Para agregar nuevos componentes:

1. Crear el componente en `src/components/ui/`
2. Usar el hook `useTheme()` para acceder al tema
3. Aplicar los estilos del tema usando las propiedades de `palette`, `typography` y `components`
4. Exportar el componente en `src/components/index.ts`
5. Documentar el componente en este README

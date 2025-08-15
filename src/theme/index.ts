// Importar desde los archivos individuales
import { defaultPalette, greenPalette, purplePalette, multisoftPalette } from './palette';
import { defaultTypography } from './typography';
import { defaultComponentConfig } from './components';

// Importar tipos
import type { ColorPalette } from './palette';
import type { TypographyConfig } from './typography';
import type { ComponentConfig } from './components';

// Definir la interfaz del tema
export interface Theme {
  palette: ColorPalette;
  typography: TypographyConfig;
  components: ComponentConfig;
}

// Tema por defecto
export const defaultTheme: Theme = {
  palette: defaultPalette,
  typography: defaultTypography,
  components: defaultComponentConfig,
};

// Tema verde
export const greenTheme: Theme = {
  palette: greenPalette,
  typography: defaultTypography,
  components: defaultComponentConfig,
};

// Tema púrpura
export const purpleTheme: Theme = {
  palette: purplePalette,
  typography: defaultTypography,
  components: defaultComponentConfig,
};

// Tema MultiSoft
export const multisoftTheme: Theme = {
  palette: multisoftPalette,
  typography: defaultTypography,
  components: defaultComponentConfig,
};

// Función para crear temas personalizados
export function createTheme(
  palette: Partial<ColorPalette> = {},
  typography: Partial<TypographyConfig> = {},
  components: Partial<ComponentConfig> = {}
): Theme {
  return {
    palette: { ...defaultPalette, ...palette },
    typography: { ...defaultTypography, ...typography },
    components: { ...defaultComponentConfig, ...components },
  };
}

// Re-exportar tipos
export type { ColorPalette, TypographyConfig, ComponentConfig };
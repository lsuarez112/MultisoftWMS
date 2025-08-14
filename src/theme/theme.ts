// Archivo de tema completamente independiente
export interface ColorPalette {
  primary: {
    main: string;
    light: string;
    dark: string;
    contrastText: string;
  };
  secondary: {
    main: string;
    light: string;
    dark: string;
    contrastText: string;
  };
  background: {
    default: string;
    paper: string;
    card: string;
  };
  text: {
    primary: string;
    secondary: string;
    disabled: string;
  };
  error: {
    main: string;
    light: string;
    dark: string;
  };
  success: {
    main: string;
    light: string;
    dark: string;
  };
  warning: {
    main: string;
    light: string;
    dark: string;
  };
  info: {
    main: string;
    light: string;
    dark: string;
  };
  grey: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
  };
}

export interface TypographyConfig {
  fontFamily: string;
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
  };
  fontWeight: {
    light: number;
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight: {
    tight: string;
    normal: string;
    relaxed: string;
  };
}

export interface ComponentConfig {
  button: {
    borderRadius: string;
    padding: {
      small: string;
      medium: string;
      large: string;
    };
    fontSize: {
      small: string;
      medium: string;
      large: string;
    };
    minHeight: {
      small: string;
      medium: string;
      large: string;
    };
  };
  card: {
    borderRadius: string;
    padding: string;
    boxShadow: string;
    border: string;
  };
  input: {
    borderRadius: string;
    padding: string;
    borderWidth: string;
    fontSize: string;
    minHeight: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
  };
}

export interface Theme {
  palette: ColorPalette;
  typography: TypographyConfig;
  components: ComponentConfig;
}

// Paletas de colores
export const defaultPalette: ColorPalette = {
  primary: {
    main: '#1976d2',
    light: '#42a5f5',
    dark: '#1565c0',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#dc004e',
    light: '#ff5983',
    dark: '#9a0036',
    contrastText: '#ffffff',
  },
  background: {
    default: '#f5f5f5',
    paper: '#ffffff',
    card: '#ffffff',
  },
  text: {
    primary: '#212121',
    secondary: '#757575',
    disabled: '#bdbdbd',
  },
  error: {
    main: '#f44336',
    light: '#e57373',
    dark: '#d32f2f',
  },
  success: {
    main: '#4caf50',
    light: '#81c784',
    dark: '#388e3c',
  },
  warning: {
    main: '#ff9800',
    light: '#ffb74d',
    dark: '#f57c00',
  },
  info: {
    main: '#2196f3',
    light: '#64b5f6',
    dark: '#1976d2',
  },
  grey: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
};

export const greenPalette: ColorPalette = {
  ...defaultPalette,
  primary: {
    main: '#2e7d32',
    light: '#4caf50',
    dark: '#1b5e20',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#ff6f00',
    light: '#ff8f00',
    dark: '#e65100',
    contrastText: '#ffffff',
  },
};

export const purplePalette: ColorPalette = {
  ...defaultPalette,
  primary: {
    main: '#7b1fa2',
    light: '#9c27b0',
    dark: '#4a148c',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#ff4081',
    light: '#ff79b0',
    dark: '#c60055',
    contrastText: '#ffffff',
  },
};

// Tema personalizado para MultiSoft
export const multisoftPalette: ColorPalette = {
  primary: {
    main: '#1e3a8a', // Azul marino profundo del logo
    light: '#3b5bb8',
    dark: '#1e40af',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#f8fafc', // Gris muy claro para botones secundarios
    light: '#ffffff',
    dark: '#e2e8f0',
    contrastText: '#475569',
  },
  background: {
    default: '#f8fafc',
    paper: '#ffffff',
    card: '#ffffff',
  },
  text: {
    primary: '#1e293b',
    secondary: '#64748b',
    disabled: '#94a3b8',
  },
  error: {
    main: '#ef4444',
    light: '#fca5a5',
    dark: '#dc2626',
  },
  success: {
    main: '#10b981',
    light: '#6ee7b7',
    dark: '#059669',
  },
  warning: {
    main: '#f59e0b',
    light: '#fcd34d',
    dark: '#d97706',
  },
  info: {
    main: '#3b82f6',
    light: '#93c5fd',
    dark: '#2563eb',
  },
  grey: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
};

// Tipografía
export const defaultTypography: TypographyConfig = {
  fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
  },
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: '1.25',
    normal: '1.5',
    relaxed: '1.75',
  },
};

// Configuración de componentes
export const defaultComponentConfig: ComponentConfig = {
  button: {
    borderRadius: '0.375rem',
    padding: {
      small: '0.5rem 1rem',
      medium: '0.75rem 1.5rem',
      large: '1rem 2rem',
    },
    fontSize: {
      small: '0.875rem',
      medium: '1rem',
      large: '1.125rem',
    },
    minHeight: {
      small: '2rem',
      medium: '2.5rem',
      large: '3rem',
    },
  },
  card: {
    borderRadius: '0.5rem',
    padding: '1.5rem',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    border: '1px solid',
  },
  input: {
    borderRadius: '0.375rem',
    padding: '0.75rem 1rem',
    borderWidth: '1px',
    fontSize: '1rem',
    minHeight: '2.5rem',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
  },
};

// Temas
export const defaultTheme: Theme = {
  palette: defaultPalette,
  typography: defaultTypography,
  components: defaultComponentConfig,
};

export const greenTheme: Theme = {
  palette: greenPalette,
  typography: defaultTypography,
  components: defaultComponentConfig,
};

export const purpleTheme: Theme = {
  palette: purplePalette,
  typography: defaultTypography,
  components: defaultComponentConfig,
};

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

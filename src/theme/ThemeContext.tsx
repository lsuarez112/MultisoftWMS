import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { defaultTheme, greenTheme, purpleTheme, multisoftTheme, createTheme } from './theme';
import type { Theme } from './theme';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  setThemeByName: (themeName: 'default' | 'green' | 'purple' | 'multisoft') => void;
  createCustomTheme: (palette?: any, typography?: any, components?: any) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  initialTheme?: Theme;
}

export function ThemeProvider({ children, initialTheme = multisoftTheme }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  const setThemeByName = (themeName: 'default' | 'green' | 'purple' | 'multisoft') => {
    switch (themeName) {
      case 'green':
        setTheme(greenTheme);
        break;
      case 'purple':
        setTheme(purpleTheme);
        break;
      case 'multisoft':
        setTheme(multisoftTheme);
        break;
      default:
        setTheme(defaultTheme);
        break;
    }
  };

  const createCustomTheme = (palette?: any, typography?: any, components?: any) => {
    const customTheme = createTheme(palette, typography, components);
    setTheme(customTheme);
  };

  const value: ThemeContextType = {
    theme,
    setTheme,
    setThemeByName,
    createCustomTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

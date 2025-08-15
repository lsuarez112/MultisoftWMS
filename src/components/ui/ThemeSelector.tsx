import React from 'react';
import { MTSButton } from './MTSButton';
import { useTheme } from '@/theme/ThemeContext';

export function ThemeSelector() {
  const { theme, setThemeByName } = useTheme();

  const themes = [
    { name: 'multisoft', label: 'MultiSoft', color: '#1e40af' },
    { name: 'default', label: 'Azul', color: '#1976d2' },
    { name: 'green', label: 'Verde', color: '#2e7d32' },
    { name: 'purple', label: 'Púrpura', color: '#7b1fa2' },
  ] as const;

  const getCurrentThemeName = () => {
    if (theme.palette.primary.main === '#1e40af') return 'multisoft';
    if (theme.palette.primary.main === '#1976d2') return 'default';
    if (theme.palette.primary.main === '#2e7d32') return 'green';
    if (theme.palette.primary.main === '#7b1fa2') return 'purple';
    return 'multisoft';
  };

  const currentTheme = getCurrentThemeName();

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Seleccionar Tema</label>
      <div className="flex flex-wrap gap-2">
        {themes.map((themeOption) => (
          <MTSButton
            key={themeOption.name}
            variant={currentTheme === themeOption.name ? 'primary' : 'outline'}
            size="small"
            onClick={() => setThemeByName(themeOption.name)}
            className="flex items-center space-x-2"
          >
            <div
              className="w-4 h-4 rounded-full border-2 border-white"
              style={{ backgroundColor: themeOption.color }}
            />
            <span>{themeOption.label}</span>
          </MTSButton>
        ))}
      </div>
      <p className="text-xs text-gray-500">
        Cambia el tema para ver cómo se adaptan los componentes
      </p>
    </div>
  );
}

import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSButton } from './MTSButton';

export interface ThemeSelectorProps {
  className?: string;
  showLabels?: boolean;
}

export function ThemeSelector({ className = '', showLabels = true }: ThemeSelectorProps) {
  const { theme, setThemeByName } = useTheme();

  const themes = [
    { name: 'default', label: 'Azul', color: '#1976d2' },
    { name: 'green', label: 'Verde', color: '#2e7d32' },
    { name: 'purple', label: 'Púrpura', color: '#7b1fa2' },
    { name: 'multisoft', label: 'MultiSoft', color: '#1e3a8a' },
  ] as const;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showLabels && (
        <span 
          className="text-sm font-medium"
          style={{ color: theme.palette.text.primary }}
        >
          Tema:
        </span>
      )}
      <div className="flex gap-1">
        {themes.map((themeOption) => {
          const isActive = theme.palette.primary.main === themeOption.color;
          return (
            <button
              key={themeOption.name}
              onClick={() => setThemeByName(themeOption.name)}
              className="w-8 h-8 rounded-full border-2 transition-all duration-200"
              style={{
                backgroundColor: themeOption.color,
                borderColor: isActive ? theme.palette.grey[800] : theme.palette.grey[300],
                transform: isActive ? 'scale(1.1)' : 'scale(1)',
                cursor: 'pointer',
              }}
              title={themeOption.label}
              aria-label={`Cambiar a tema ${themeOption.label}`}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.borderColor = theme.palette.grey[500];
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.borderColor = theme.palette.grey[300];
                }
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

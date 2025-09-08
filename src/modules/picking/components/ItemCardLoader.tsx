import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSCard, MTSCardContent } from '@/components';

export const ItemCardLoader: React.FC = () => {
  const { theme } = useTheme();

  return (
    <MTSCard
      variant="elevated"
      padding="medium"
      className="animate-pulse"
    >
      <MTSCardContent>
        <div className="space-y-3">
          {/* Header con código y estado */}
          <div className="flex justify-between items-start">
            <div>
              <div
                className="h-6 rounded w-24 mb-2"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
              <div
                className="h-4 rounded w-32"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
            </div>
            <div
              className="h-6 rounded w-20"
              style={{ backgroundColor: theme.palette.text.secondary + '20' }}
            ></div>
          </div>

          {/* Información principal */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <div
                className="h-4 rounded w-16"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
              <div
                className="h-4 rounded w-20"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
            </div>
            <div className="space-y-2">
              <div
                className="h-4 rounded w-20"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
              <div
                className="h-4 rounded w-16"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
            </div>
          </div>

          {/* Barra de progreso */}
          <div className="space-y-1">
            <div className="flex justify-between">
              <div
                className="h-3 rounded w-16"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
              <div
                className="h-3 rounded w-8"
                style={{ backgroundColor: theme.palette.text.secondary + '20' }}
              ></div>
            </div>
            <div
              className="w-full rounded-full h-2"
              style={{ backgroundColor: theme.palette.text.secondary + '20' }}
            >
              <div
                className="h-2 rounded-full w-1/3"
                style={{ backgroundColor: theme.palette.text.secondary + '40' }}
              ></div>
            </div>
          </div>
        </div>
      </MTSCardContent>
    </MTSCard>
  );
};

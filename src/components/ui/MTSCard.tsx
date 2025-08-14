import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

export interface MTSCardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'small' | 'medium' | 'large';
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export function MTSCard({
  children,
  variant = 'default',
  padding = 'medium',
  className = '',
  onClick,
  hoverable = false,
}: MTSCardProps) {
  const { theme } = useTheme();
  const { palette, typography } = theme;

  const baseStyles = `
    transition-all duration-150
    ${onClick ? 'cursor-pointer' : ''}
  `;

  const getVariantStyles = () => {
    switch (variant) {
      case 'default':
        return {
          backgroundColor: palette.background.card,
          border: `1px solid ${palette.grey[200]}`,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
        };
      case 'elevated':
        return {
          backgroundColor: palette.background.card,
          border: 'none',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
        };
      case 'outlined':
        return {
          backgroundColor: palette.background.card,
          border: `1px solid ${palette.grey[300]}`,
          boxShadow: 'none',
        };
      case 'filled':
        return {
          backgroundColor: palette.grey[50],
          border: `1px solid ${palette.grey[200]}`,
          boxShadow: 'none',
        };
      default:
        return {};
    }
  };

  const getPaddingStyles = () => {
    switch (padding) {
      case 'none':
        return { padding: '0' };
      case 'small':
        return { padding: '16px' };
      case 'medium':
        return { padding: '20px' };
      case 'large':
        return { padding: '24px' };
      default:
        return { padding: '20px' };
    }
  };

  const cardStyles = `
    ${baseStyles}
    ${className}
  `.replace(/\s+/g, ' ').trim();

  const variantStyles = getVariantStyles();
  const paddingStyles = getPaddingStyles();

  return (
    <div
      onClick={onClick}
      className={cardStyles}
      style={{
        ...variantStyles,
        ...paddingStyles,
        fontFamily: typography.fontFamily,
        borderRadius: '12px',
        transition: 'all 0.15s ease-in-out',
        ...(hoverable && {
          ':hover': {
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
            transform: 'translateY(-1px)',
          },
        }),
      }}
    >
      {children}
    </div>
  );
}

// Componente para el encabezado de la tarjeta
export interface MTSCardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function MTSCardHeader({ children, className = '' }: MTSCardHeaderProps) {
  const { theme } = useTheme();
  const { palette, typography } = theme;

  return (
    <div
      className={`mb-4 ${className}`}
      style={{
        fontFamily: typography.fontFamily,
        color: palette.text.primary,
      }}
    >
      {children}
    </div>
  );
}

// Componente para el contenido de la tarjeta
export interface MTSCardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function MTSCardContent({ children, className = '' }: MTSCardContentProps) {
  const { theme } = useTheme();
  const { palette, typography } = theme;

  return (
    <div
      className={className}
      style={{
        fontFamily: typography.fontFamily,
        color: palette.text.primary,
      }}
    >
      {children}
    </div>
  );
}

// Componente para las acciones de la tarjeta
export interface MTSCardActionsProps {
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'center' | 'right' | 'space-between';
}

export function MTSCardActions({ 
  children, 
  className = '',
  align = 'right'
}: MTSCardActionsProps) {
  const { theme } = useTheme();
  const { palette, typography } = theme;

  const getAlignStyles = () => {
    switch (align) {
      case 'left':
        return 'justify-start';
      case 'center':
        return 'justify-center';
      case 'right':
        return 'justify-end';
      case 'space-between':
        return 'justify-between';
      default:
        return 'justify-end';
    }
  };

  return (
    <div
      className={`flex items-center gap-3 mt-4 ${getAlignStyles()} ${className}`}
      style={{
        fontFamily: typography.fontFamily,
      }}
    >
      {children}
    </div>
  );
}

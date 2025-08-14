import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

export interface MTSBadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default';
  size?: 'small' | 'medium' | 'large';
  className?: string;
  rounded?: boolean;
}

export function MTSBadge({
  children,
  variant = 'default',
  size = 'medium',
  className = '',
  rounded = false,
}: MTSBadgeProps) {
  const { theme } = useTheme();
  const { palette, typography } = theme;

  const baseStyles = `
    inline-flex items-center justify-center
    font-medium
    ${rounded ? 'rounded-full' : 'rounded-md'}
  `;

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,
        };
      case 'secondary':
        return {
          backgroundColor: palette.secondary.main,
          color: palette.secondary.contrastText,
        };
      case 'success':
        return {
          backgroundColor: palette.success.main,
          color: 'white',
        };
      case 'warning':
        return {
          backgroundColor: palette.warning.main,
          color: 'white',
        };
      case 'error':
        return {
          backgroundColor: palette.error.main,
          color: 'white',
        };
      case 'info':
        return {
          backgroundColor: palette.info.main,
          color: 'white',
        };
      case 'default':
        return {
          backgroundColor: palette.grey[100],
          color: palette.text.primary,
        };
      default:
        return {};
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { 
          padding: '2px 6px', 
          fontSize: '11px',
          minHeight: '18px',
          borderRadius: rounded ? '9px' : '4px',
        };
      case 'medium':
        return { 
          padding: '4px 8px', 
          fontSize: '12px',
          minHeight: '20px',
          borderRadius: rounded ? '10px' : '6px',
        };
      case 'large':
        return { 
          padding: '6px 10px', 
          fontSize: '13px',
          minHeight: '24px',
          borderRadius: rounded ? '12px' : '8px',
        };
      default:
        return { 
          padding: '4px 8px', 
          fontSize: '12px',
          minHeight: '20px',
          borderRadius: rounded ? '10px' : '6px',
        };
    }
  };

  const badgeStyles = `
    ${baseStyles}
    ${className}
  `.replace(/\s+/g, ' ').trim();

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <span
      className={badgeStyles}
      style={{
        ...variantStyles,
        ...sizeStyles,
        fontFamily: typography.fontFamily,
        fontWeight: 500,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

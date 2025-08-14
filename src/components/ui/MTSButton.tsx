import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

export interface MTSButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  fullWidth?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  loading?: boolean;
}

export function MTSButton({
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  className = '',
  loading = false,
}: MTSButtonProps) {
  const { theme } = useTheme();
  const { palette, typography } = theme;

  // Estilos base del botón - más elegantes como iPhone
  const baseStyles = `
    inline-flex items-center justify-center
    font-medium transition-all duration-150
    focus:outline-none focus:ring-1 focus:ring-offset-1
    disabled:opacity-40 disabled:cursor-not-allowed
    ${fullWidth ? 'w-full' : ''}
  `;

  // Obtener estilos dinámicos basados en el tema
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,
          border: 'none',
        };
      case 'secondary':
        return {
          backgroundColor: palette.secondary.main,
          color: palette.secondary.contrastText,
          border: 'none',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: palette.primary.main,
          border: `1px solid ${palette.primary.main}`,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: palette.text.primary,
          border: 'none',
        };
      case 'danger':
        return {
          backgroundColor: palette.error.main,
          color: 'white',
          border: 'none',
        };
      case 'success':
        return {
          backgroundColor: palette.success.main,
          color: 'white',
          border: 'none',
        };
      default:
        return {};
    }
  };

  const getHoverStyles = () => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: palette.primary.dark };
      case 'secondary':
        return { backgroundColor: palette.secondary.dark };
      case 'outline':
        return { 
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText
        };
      case 'ghost':
        return { backgroundColor: palette.grey[50] };
      case 'danger':
        return { backgroundColor: palette.error.dark };
      case 'success':
        return { backgroundColor: palette.success.dark };
      default:
        return {};
    }
  };

  // Tamaños más pequeños y elegantes como iPhone
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          padding: '6px 12px',
          fontSize: '13px',
          minHeight: '32px',
          borderRadius: '6px',
        };
      case 'medium':
        return {
          padding: '10px 16px',
          fontSize: '14px',
          minHeight: '40px',
          borderRadius: '8px',
        };
      case 'large':
        return {
          padding: '12px 20px',
          fontSize: '15px',
          minHeight: '44px',
          borderRadius: '10px',
        };
      default:
        return {
          padding: '10px 16px',
          fontSize: '14px',
          minHeight: '40px',
          borderRadius: '8px',
        };
    }
  };

  const buttonStyles = `
    ${baseStyles}
    ${className}
  `.replace(/\s+/g, ' ').trim();

  const variantStyles = getVariantStyles();
  const hoverStyles = getHoverStyles();
  const sizeStyles = getSizeStyles();

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={buttonStyles}
      style={{
        ...variantStyles,
        ...sizeStyles,
        fontFamily: typography.fontFamily,
        fontWeight: 500,
        transition: 'all 0.15s ease-in-out',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.4 : 1,
        boxShadow: variant === 'primary' ? '0 1px 2px rgba(0, 0, 0, 0.1)' : 'none',
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          Object.assign(e.currentTarget.style, hoverStyles);
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          Object.assign(e.currentTarget.style, variantStyles);
        }
      }}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-3 w-3"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}

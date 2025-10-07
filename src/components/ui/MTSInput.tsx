import React, { forwardRef } from 'react';
import { useTheme } from '@/theme/ThemeContext';

export interface MTSInputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onKeyPress?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  fullWidth?: boolean;
  error?: boolean;
  helperText?: string;
  label?: string;
  name?: string;
  id?: string;
  className?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  size?: 'small' | 'medium' | 'large';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const MTSInput = forwardRef<HTMLInputElement, MTSInputProps>(
  (
    {
      type = 'text',
      placeholder,
      value,
      defaultValue,
      onChange,
      onBlur,
      onFocus,
      onKeyDown,
      onKeyPress,
      disabled = false,
      required = false,
      readOnly = false,
      fullWidth = false,
      error = false,
      helperText,
      label,
      name,
      id,
      className = '',
      autoComplete,
      autoFocus = false,
      maxLength,
      minLength,
      pattern,
      size = 'medium',
      leftIcon,
      rightIcon,
    },
    ref
  ) => {
    const { theme } = useTheme();
    const { palette, typography } = theme;

    const inputId = id || name;

    const getSizeStyles = () => {
      switch (size) {
        case 'small':
          return {
            fontSize: '13px',
            padding: leftIcon ? '8px 8px 8px 32px' : rightIcon ? '8px 32px 8px 8px' : '8px 12px',
            minHeight: '32px',
            borderRadius: '6px',
          };
        case 'large':
          return {
            fontSize: '16px',
            padding: leftIcon ? '16px 16px 16px 48px' : rightIcon ? '16px 48px 16px 16px' : '16px 20px',
            minHeight: '52px',
            borderRadius: '10px',
          };
        case 'medium':
        default:
          return {
            fontSize: '15px',
            padding: leftIcon ? '12px 12px 12px 40px' : rightIcon ? '12px 40px 12px 12px' : '12px 16px',
            minHeight: '44px',
            borderRadius: '8px',
          };
      }
    };

    const sizeStyles = getSizeStyles();

    const baseStyles = `
      block w-full
      transition-all duration-150
      focus:outline-none focus:ring-1 focus:ring-offset-0
      disabled:opacity-40 disabled:cursor-not-allowed
      ${fullWidth ? 'w-full' : ''}
    `;

    const getInputStyles = () => {
      const borderColor = error ? palette.error.main : palette.grey[300];
      const focusColor = error ? palette.error.main : palette.primary.main;
      
      return {
        border: `1px solid ${borderColor}`,
        backgroundColor: palette.background.paper,
        color: palette.text.primary,
        '::placeholder': {
          color: palette.text.secondary,
        },
        ':focus': {
          borderColor: focusColor,
          boxShadow: `0 0 0 1px ${focusColor}20`,
        },
      };
    };

    const inputStyles = `
      ${baseStyles}
      ${className}
    `.replace(/\s+/g, ' ').trim();

    const dynamicStyles = getInputStyles();

    return (
      <div className={`${fullWidth ? 'w-full' : ''}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium mb-2"
            style={{
              color: palette.text.primary,
              fontFamily: typography.fontFamily,
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            {label}
            {required && <span style={{ color: palette.error.main }}> *</span>}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div 
              className={`absolute top-1/2 transform -translate-y-1/2 ${
                size === 'small' ? 'left-2' : size === 'large' ? 'left-4' : 'left-3'
              }`}
              style={{ color: palette.text.secondary }}
            >
              {leftIcon}
            </div>
          )}
          
          <input
            ref={ref}
            type={type}
            id={inputId}
            name={name}
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder}
            onChange={onChange}
            onBlur={onBlur}
            onFocus={onFocus}
            onKeyDown={onKeyDown}
            onKeyPress={onKeyPress}
            disabled={disabled}
            required={required}
            readOnly={readOnly}
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            maxLength={maxLength}
            minLength={minLength}
            pattern={pattern}
            className={inputStyles}
            style={{
              ...dynamicStyles,
              fontFamily: typography.fontFamily,
              fontSize: sizeStyles.fontSize,
              padding: sizeStyles.padding,
              minHeight: sizeStyles.minHeight,
              borderRadius: sizeStyles.borderRadius,
              transition: 'all 0.15s ease-in-out',
              opacity: disabled ? 0.4 : 1,
              cursor: disabled ? 'not-allowed' : 'text',
            }}
          />
          
          {rightIcon && (
            <div 
              className={`absolute top-1/2 transform -translate-y-1/2 ${
                size === 'small' ? 'right-2' : size === 'large' ? 'right-4' : 'right-3'
              }`}
              style={{ color: palette.text.secondary }}
            >
              {rightIcon}
            </div>
          )}
        </div>
        
        {helperText && (
          <p
            className="mt-1 text-sm"
            style={{
              color: error ? palette.error.main : palette.text.secondary,
              fontFamily: typography.fontFamily,
              fontSize: '13px',
              lineHeight: '1.4',
            }}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

MTSInput.displayName = 'MTSInput';

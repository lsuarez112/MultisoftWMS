import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

export interface MTSCheckboxProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  name?: string;
  id?: string;
  className?: string;
  required?: boolean;
}

export function MTSCheckbox({
  checked = false,
  onChange,
  disabled = false,
  label,
  name,
  id,
  className = '',
  required = false,
}: MTSCheckboxProps) {
  const { theme } = useTheme();
  const { palette, typography } = theme;

  const checkboxId = id || name;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange && !disabled) {
      onChange(e.target.checked);
    }
  };

  const baseStyles = `
    flex items-center gap-3
    ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
  `;

  const checkboxStyles = `
    relative w-5 h-5
    border-2 rounded-md
    transition-all duration-150
    focus:outline-none focus:ring-2 focus:ring-offset-1
    ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
  `;

  const getCheckboxStyles = () => {
    if (disabled) {
      return {
        borderColor: palette.grey[300],
        backgroundColor: palette.grey[100],
      };
    }

    if (checked) {
      return {
        borderColor: palette.primary.main,
        backgroundColor: palette.primary.main,
      };
    }

    return {
      borderColor: palette.grey[300],
      backgroundColor: 'white',
    };
  };

  const containerStyles = `
    ${baseStyles}
    ${className}
  `.replace(/\s+/g, ' ').trim();

  const checkboxElementStyles = `
    ${checkboxStyles}
  `.replace(/\s+/g, ' ').trim();

  const dynamicStyles = getCheckboxStyles();

  return (
    <label className={containerStyles}>
      <div className="relative">
        <input
          type="checkbox"
          id={checkboxId}
          name={name}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          required={required}
          className="sr-only"
        />
        <div
          className={checkboxElementStyles}
          style={{
            ...dynamicStyles,
            transition: 'all 0.15s ease-in-out',
          }}
        >
          {checked && (
            <svg
              className="absolute inset-0 w-full h-full text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
      </div>
      
      {label && (
        <span
          className="text-sm"
          style={{
            color: palette.text.primary,
            fontFamily: typography.fontFamily,
            fontSize: '14px',
            fontWeight: 400,
          }}
        >
          {label}
          {required && <span style={{ color: palette.error.main }}> *</span>}
        </span>
      )}
    </label>
  );
}

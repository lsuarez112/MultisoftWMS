import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSIcon } from '@/components';
import type { MTSIconProps } from '@/components/ui/MTSIcon';

interface IconWithTextProps {
  icon: MTSIconProps['name'];
  text: string;
  iconColor?: string;
  textColor?: string;
  size?: 'small' | 'medium' | 'large';
  className?: string;
  maxLength?: number;
  variant?: 'outline' | 'solid';
}

export const IconWithText: React.FC<IconWithTextProps> = ({
  icon,
  text,
  iconColor,
  textColor,
  size = 'medium',
  className = '',
  maxLength = 30,
  variant = 'solid'
}) => {
  const { theme } = useTheme();

  const sizeClasses = {
    small: 'text-xs gap-1 px-1.5 py-0.5',
    medium: 'text-sm gap-1.5 px-2 py-1',
    large: 'text-base gap-2 px-2.5 py-1.5'
  };

  const iconSizes: Record<'small' | 'medium' | 'large', 'small' | 'medium' | 'large'> = {
    small: 'small',
    medium: 'small',
    large: 'medium'
  };

  // Truncar texto si es más largo que maxLength
  const displayText = text.length > maxLength 
    ? `${text.substring(0, maxLength - 3)}...` 
    : text;
  
  const shouldShowTooltip = text.length > maxLength;

  return (
    <div 
      className={`inline-flex items-center ${sizeClasses[size]} ${className} rounded-lg`}
      title={shouldShowTooltip ? text : undefined}
      style={{
        backgroundColor: '#f9fafb'
      }}
    >
      <MTSIcon
        name={icon}
        size={iconSizes[size]}
        color={iconColor || theme.palette.text.secondary}
        variant={variant}
        className=""
      />
      <span 
        style={{ 
          color: textColor || theme.palette.text.secondary
        }}
        className="whitespace-nowrap"
      >
        {displayText}
      </span>
    </div>
  );
};


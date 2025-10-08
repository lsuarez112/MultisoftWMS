import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '@/theme/ThemeContext';

interface TruncatedTextProps {
  text: string;
  maxLength?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const TruncatedText: React.FC<TruncatedTextProps> = ({
  text,
  maxLength = 20,
  className = '',
  style = {}
}) => {
  const { theme } = useTheme();
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const textRef = useRef<HTMLSpanElement>(null);

  const isTextTruncated = text.length > maxLength;
  const displayText = isTextTruncated ? `${text.substring(0, maxLength)}...` : text;

  const handleMouseEnter = (e: React.MouseEvent) => {
    if (isTextTruncated) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltipPosition({
        x: rect.left + rect.width / 2,
        y: rect.top - 10
      });
      setShowTooltip(true);
    }
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <>
      <span
        ref={textRef}
        className={`${className} ${isTextTruncated ? 'cursor-help' : ''}`}
        style={style}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {displayText}
      </span>
      
      {showTooltip && isTextTruncated && (
        <div
          style={{
            position: 'fixed',
            left: tooltipPosition.x,
            top: tooltipPosition.y,
            transform: 'translateX(-50%)',
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            border: `1px solid ${theme.palette.text.secondary}`,
            zIndex: 1000,
            maxWidth: '300px',
            wordWrap: 'break-word',
            whiteSpace: 'pre-wrap'
          }}
        >
          {text}
        </div>
      )}
    </>
  );
};

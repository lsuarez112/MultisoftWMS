import React, { useState, useRef, useEffect } from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';

interface DropdownItem {
  id: string;
  label?: string;
  value?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  divider?: boolean;
}

interface MTSDropdownProps {
  trigger?: React.ReactNode;
  items: DropdownItem[];
  width?: number | string;
  align?: 'left' | 'right';
  className?: string;
  // Props para modo select
  placeholder?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSelect?: (value: string) => void;
  disabled?: boolean;
  selectMode?: boolean;
}

export const MTSDropdown: React.FC<MTSDropdownProps> = ({
  trigger,
  items,
  width = 200,
  align = 'right',
  className = '',
  // Props para modo select
  placeholder = 'Seleccionar...',
  defaultValue,
  value,
  onChange,
  onSelect,
  disabled = false,
  selectMode = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value || defaultValue || '');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Actualizar valor seleccionado cuando cambie la prop value
  useEffect(() => {
    if (value !== undefined) {
      setSelectedValue(value);
    }
  }, [value]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleItemClick = (item: DropdownItem) => {
    if (item.disabled) return;
    
    if (selectMode && item.value) {
      setSelectedValue(item.value);
      setIsOpen(false);
      
      // Llamar tanto onChange como onSelect para compatibilidad
      if (onChange) {
        onChange(item.value);
      }
      if (onSelect) {
        onSelect(item.value);
      }
    } else if (item.onClick) {
      item.onClick();
      setIsOpen(false);
    }
  };

  // Generar trigger para modo select si no se proporciona
  const selectTrigger = selectMode ? (
    <Box
      onClick={() => !disabled && handleToggle()}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 2,
        py: 1.5,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        backgroundColor: 'background.paper',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        '&:hover': {
          borderColor: disabled ? 'divider' : 'primary.main'
        }
      }}
    >
      <Typography variant="body2" color={selectedValue ? 'text.primary' : 'text.secondary'}>
        {selectedValue ? items.find(item => item.value === selectedValue)?.label : placeholder}
      </Typography>
      <Box sx={{ ml: 1, transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
        ▼
      </Box>
    </Box>
  ) : null;

  return (
    <Box ref={dropdownRef} className={`relative inline-block ${className}`}>
      {/* Trigger button */}
      <Box onClick={selectMode ? undefined : handleToggle} sx={{ cursor: selectMode ? 'default' : 'pointer' }}>
        {selectMode ? selectTrigger : trigger}
      </Box>

      {/* Dropdown menu */}
      {isOpen && (
        <Paper
          elevation={8}
          sx={{
            position: 'absolute',
            top: '100%',
            [align]: 0,
            zIndex: 1300,
            width,
            mt: 1,
            py: 1,
            borderRadius: 1,
            overflow: 'hidden',
            animation: 'dropdownEnter 0.1s ease-out',
            '@keyframes dropdownEnter': {
              '0%': {
                opacity: 0,
                transform: 'scale(0.95) translateY(-8px)'
              },
              '100%': {
                opacity: 1,
                transform: 'scale(1) translateY(0)'
              }
            }
          }}
        >
          {items.map((item, index) => (
            <React.Fragment key={item.id}>
              {item.divider ? (
                <Divider sx={{ my: 0.5 }} />
              ) : (
                <Box
                  onClick={() => handleItemClick(item)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 2,
                    py: 1.5,
                    cursor: item.disabled ? 'not-allowed' : 'pointer',
                    color: item.disabled ? 'text.disabled' : 'text.primary',
                    backgroundColor: selectMode && item.value === selectedValue ? 'primary.light' : 'transparent',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: item.disabled ? 'transparent' : 'action.hover'
                    },
                    '&:active': {
                      backgroundColor: item.disabled ? 'transparent' : 'action.selected'
                    }
                  }}
                >
                  {item.icon && (
                    <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                      {item.icon}
                    </Box>
                  )}
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '0.875rem',
                      fontWeight: 400,
                      opacity: item.disabled ? 0.5 : 1
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
              )}
            </React.Fragment>
          ))}
        </Paper>
      )}
    </Box>
  );
};

export default MTSDropdown;

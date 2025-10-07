import React from 'react';
import {
  Autocomplete,
  TextField,
  Chip,
  Box,
  FormControl,
  InputLabel,
  FormHelperText
} from '@mui/material';
import type { AutocompleteProps, TextFieldProps } from '@mui/material';

export interface MTSMultiSelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface MTSMultiSelectProps {
  // Props básicas
  options: MTSMultiSelectOption[];
  value?: (string | number)[];
  onChange?: (value: (string | number)[]) => void;
  placeholder?: string;
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  required?: boolean;
  
  // Props de funcionalidad
  filterSelectedOptions?: boolean;
  freeSolo?: boolean;
  clearOnBlur?: boolean;
  selectOnFocus?: boolean;
  handleHomeEndKeys?: boolean;
  
  // Props de estilo
  size?: 'small' | 'medium';
  variant?: 'outlined' | 'filled' | 'standard';
  fullWidth?: boolean;
  maxWidth?: string | number;
  
  // Props de chips
  chipVariant?: 'filled' | 'outlined';
  chipColor?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  
  // Props de búsqueda
  noOptionsText?: string;
  loading?: boolean;
  loadingText?: string;
  
  // Props de validación
  minSelections?: number;
  maxSelections?: number;
  
  // Props de accesibilidad
  id?: string;
  name?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

export const MTSMultiSelect: React.FC<MTSMultiSelectProps> = ({
  options = [],
  value = [],
  onChange,
  placeholder = 'Seleccionar opciones...',
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  filterSelectedOptions = true,
  freeSolo = false,
  clearOnBlur = true,
  selectOnFocus = true,
  handleHomeEndKeys = true,
  size = 'medium',
  variant = 'outlined',
  fullWidth = true,
  maxWidth,
  chipVariant = 'outlined',
  chipColor = 'primary',
  noOptionsText = 'No hay opciones disponibles',
  loading = false,
  loadingText = 'Cargando...',
  minSelections,
  maxSelections,
  id,
  name,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  ...props
}) => {
  // Validar límites de selección
  const validateSelection = (newValue: (string | number)[]) => {
    if (minSelections !== undefined && newValue.length < minSelections) {
      return false;
    }
    if (maxSelections !== undefined && newValue.length > maxSelections) {
      return false;
    }
    return true;
  };

  const handleChange = (
    event: React.SyntheticEvent,
    newValue: string | number | (string | number)[] | null
  ) => {
    if (onChange) {
      const arrayValue = Array.isArray(newValue) ? newValue : (newValue ? [newValue] : []);
      
      if (validateSelection(arrayValue)) {
        onChange(arrayValue);
      }
    }
  };

  // Obtener opciones filtradas
  const getFilteredOptions = () => {
    if (filterSelectedOptions) {
      return options.filter(option => !value.includes(option.value));
    }
    return options;
  };

  // Renderizar chips personalizados
  const renderTags = (tagValue: readonly (string | number)[], getTagProps: any) => {
    return tagValue.map((option: string | number, index: number) => {
      const optionData = options.find(opt => opt.value === option);
      const { key, ...tagProps } = getTagProps({ index });
      
      return (
        <Chip
          key={`chip-${option}-${index}`} // Key única basada en value e index
          label={optionData?.label || option}
          variant={chipVariant}
          color={chipColor}
          size={size}
          disabled={disabled || optionData?.disabled}
          {...tagProps}
        />
      );
    });
  };

  // Renderizar input
  const renderInput = (params: any) => (
    <TextField
      {...params}
      label={label}
      placeholder={placeholder}
      variant={variant}
      size={size}
      error={error}
      disabled={disabled}
      required={required}
      fullWidth={fullWidth}
      inputProps={{
        ...params.inputProps,
        'aria-label': ariaLabel,
        'aria-describedby': ariaDescribedBy,
      }}
    />
  );

  const autocompleteProps = {
    multiple: true,
    options: getFilteredOptions().map(option => option.value),
    value: value,
    onChange: handleChange,
    disabled: disabled,
    loading: loading,
    clearOnBlur: clearOnBlur,
    selectOnFocus: selectOnFocus,
    handleHomeEndKeys: handleHomeEndKeys,
    filterSelectedOptions: filterSelectedOptions,
    noOptionsText: noOptionsText,
    loadingText: loadingText,
    getOptionLabel: (option: string | number) => {
      const optionData = options.find(opt => opt.value === option);
      return optionData?.label || String(option);
    },
    getOptionKey: (option: string | number) => {
      // Usar el value como key para asegurar unicidad
      return String(option);
    },
    isOptionEqualToValue: (option: string | number, value: string | number) => option === value,
    renderTags: renderTags,
    renderInput: renderInput,
    id: id,
    ...props
  };

  const containerStyle = {
    width: fullWidth ? '100%' : 'auto',
    maxWidth: maxWidth,
  };

  return (
    <Box sx={containerStyle}>
      <FormControl 
        fullWidth={fullWidth} 
        error={error}
        disabled={disabled}
        required={required}
      >
        <Autocomplete {...autocompleteProps} />
        {helperText && (
          <FormHelperText id={`${id}-helper-text`}>
            {helperText}
          </FormHelperText>
        )}
      </FormControl>
    </Box>
  );
};

export default MTSMultiSelect;

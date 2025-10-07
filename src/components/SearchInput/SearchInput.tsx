import React, { useState, useCallback } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

interface SearchInputProps {
  label?: string;
  placeholder?: string;
  onSearch?: (searchTerm: string) => void;
  debounceDelay?: number;
  size?: 'small' | 'medium';
  fullWidth?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  label = "Buscar",
  placeholder,
  onSearch,
  debounceDelay = 500,
  size = 'small'
}) => {
  const [inputValue, setInputValue] = useState('');
  const debouncedValue = useDebouncedValue(inputValue, debounceDelay);

  // Función para manejar búsqueda manual (botón)
  const handleManualSearch = useCallback(() => {
    if (onSearch) {
      onSearch(inputValue.trim());
    }
  }, [inputValue, onSearch]);

  // Función para manejar Enter
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleManualSearch();
    }
  }, [handleManualSearch]);

  // Función para manejar búsqueda automática (debounced)
  React.useEffect(() => {
    if (onSearch && debouncedValue !== inputValue) {
      onSearch(debouncedValue);
    }
  }, [debouncedValue, onSearch]);

  return (
    <div className="relative">
      <input
        type="text"
        className="w-full px-4 py-2 pr-12 text-gray-700 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        placeholder={placeholder || label}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button
        onClick={handleManualSearch}
        className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-blue-600"
      >
        <SearchIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

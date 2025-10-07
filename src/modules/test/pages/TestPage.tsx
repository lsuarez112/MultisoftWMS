import React, { useState } from 'react';
import { AppLayout } from '@/components';
import { MTSInput } from '@/components/ui/MTSInput';

export default function TestPage() {
  const [inputValue, setInputValue] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log('🔄 Valor del input cambiado:', value);
    setInputValue(value);
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log('👋 onBlur - Valor cuando se sale del foco:', value);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.charCode === 13) {
      console.log('⌨️ Enter presionado - Valor actual:', inputValue);
      e.preventDefault();
    } else {
      console.log('⌨️ Tecla presionada:', e.key, 'charCode:', e.charCode);
    }
  };

  return (
    <AppLayout
      title="Página de Test"
      subtitle="Probando el comportamiento del MTSInput"
    >
      <div className="space-y-6">
        <div className="max-w-md">
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Input de Prueba
          </label>
          <MTSInput
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyPress={handleKeyPress}
            placeholder="Escribe algo aquí... (Enter para confirmar)"
            fullWidth
          />
        </div>
        
        <div className="mt-4 p-4 bg-gray-100 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            Estado actual:
          </h3>
          <p className="text-sm text-gray-600">
            Valor: <span className="font-mono bg-white px-2 py-1 rounded">{inputValue || '(vacío)'}</span>
          </p>
        </div>
        
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-medium text-blue-700 mb-2">
            Instrucciones:
          </h3>
          <ul className="text-sm text-blue-600 space-y-1">
            <li>• Abre la consola del navegador (F12)</li>
            <li>• <strong>onChange:</strong> Se ejecuta con cada tecla que escribas</li>
            <li>• <strong>onBlur:</strong> Se ejecuta cuando sales del campo (haces clic fuera)</li>
            <li>• <strong>onKeyPress:</strong> Se ejecuta cuando presionas Enter</li>
          </ul>
        </div>
      </div>
    </AppLayout>
  );
}

import React, { useState, useCallback, useEffect } from 'react';
import { Dropdown } from '../Dropdown';

interface PickingFiltersProps {
  onFilterChange?: (filters: any) => void;
  onLimpiarFiltros?: () => void;
  filterZona: string;
  filterPrioridad: string;
  filterDeposit: string;
  filterLocation: string;
  onFilterZonaChange: (value: string) => void;
  onFilterPrioridadChange: (value: string) => void;
  onFilterDepositChange: (value: string) => void;
  onFilterLocationChange: (value: string) => void;
}

export const PickingFilters: React.FC<PickingFiltersProps> = ({ 
  onFilterChange, 
  onLimpiarFiltros,
  filterZona,
  filterPrioridad,
  filterDeposit,
  filterLocation,
  onFilterZonaChange,
  onFilterPrioridadChange,
  onFilterDepositChange,
  onFilterLocationChange
}) => {
  // Estados locales para todos los filtros
  const [localFilterZona, setLocalFilterZona] = useState(filterZona);
  const [localFilterPrioridad, setLocalFilterPrioridad] = useState(filterPrioridad);
  const [localFilterDeposit, setLocalFilterDeposit] = useState(filterDeposit);
  const [localFilterLocation, setLocalFilterLocation] = useState(filterLocation);

  // Sincronizar estados locales cuando cambien los filtros externos
  useEffect(() => {
    setLocalFilterZona(filterZona);
    setLocalFilterPrioridad(filterPrioridad);
    setLocalFilterDeposit(filterDeposit);
    setLocalFilterLocation(filterLocation);
  }, [filterZona, filterPrioridad, filterDeposit, filterLocation]);

  // Función para aplicar todos los filtros
  const handleAplicarFiltros = useCallback(() => {
    onFilterZonaChange(localFilterZona);
    onFilterPrioridadChange(localFilterPrioridad);
    onFilterDepositChange(localFilterDeposit);
    onFilterLocationChange(localFilterLocation);
  }, [
    localFilterZona,
    localFilterPrioridad,
    localFilterDeposit,
    localFilterLocation,
    onFilterZonaChange,
    onFilterPrioridadChange,
    onFilterDepositChange,
    onFilterLocationChange
  ]);

  // Función para limpiar filtros
  const handleLimpiar = () => {
    setLocalFilterZona('');
    setLocalFilterPrioridad('');
    setLocalFilterDeposit('');
    setLocalFilterLocation('');
    onFilterZonaChange('');
    onFilterPrioridadChange('');
    onFilterDepositChange('');
    onFilterLocationChange('');
    onLimpiarFiltros?.();
  };

  // Verificar si hay cambios pendientes
  const hasChanges = 
    localFilterZona !== filterZona ||
    localFilterPrioridad !== filterPrioridad ||
    localFilterDeposit !== filterDeposit ||
    localFilterLocation !== filterLocation;

  const triggerButton = (
    <button className="relative z-10 block p-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:border-blue-500 focus:ring-opacity-40 focus:ring-blue-300 focus:ring focus:outline-none hover:bg-gray-50">
      <svg className="w-5 h-5 text-gray-800" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
      </svg>
      {hasChanges && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
      )}
    </button>
  );

  return (
    <Dropdown trigger={triggerButton} width="w-80 md:w-96" align="right">
      <div className="px-4 py-3 space-y-4 max-h-[70vh] overflow-y-auto">
        {/* Título */}
        <div className="border-b border-gray-200 pb-2">
          <h3 className="text-sm font-semibold text-gray-900">Filtros Avanzados</h3>
          {hasChanges && (
            <p className="text-xs text-orange-600 mt-1">
              Tienes cambios pendientes. Presiona "Aplicar Filtros" para guardarlos.
            </p>
          )}
        </div>

        {/* Filtro de Depósito */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Depósito
          </label>
          <select 
            value={localFilterDeposit}
            onChange={(e) => setLocalFilterDeposit(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Todos los depósitos</option>
            <option value="001">001 - Depósito Principal</option>
            <option value="002">002 - Depósito Secundario</option>
            <option value="003">003 - Depósito Terciario</option>
          </select>
        </div>

        {/* Filtro de Ubicación */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ubicación
          </label>
          <input 
            type="text"
            value={localFilterLocation}
            onChange={(e) => setLocalFilterLocation(e.target.value)}
            placeholder="Ej: A-01-01, B-02-03 (escribe las ubicaciones que quieres buscar)"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Filtro de Zona */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zona
          </label>
          <select 
            value={localFilterZona}
            onChange={(e) => setLocalFilterZona(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Todas las zonas</option>
            <option value="Zona Norte">Zona Norte</option>
            <option value="Zona Sur">Zona Sur</option>
            <option value="Zona Este">Zona Este</option>
            <option value="Zona Oeste">Zona Oeste</option>
            <option value="Zona Centro">Zona Centro</option>
          </select>
        </div>

        {/* Filtro de Prioridad */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Prioridad
          </label>
          <select 
            value={localFilterPrioridad}
            onChange={(e) => setLocalFilterPrioridad(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Todas las prioridades</option>
            <option value="Alta">Alta</option>
            <option value="Media">Media</option>
            <option value="Baja">Baja</option>
          </select>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-2 pt-2 border-t border-gray-200">
          <button 
            className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={handleLimpiar}
          >
            Limpiar
          </button>
          <button 
            className={`flex-1 px-3 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasChanges 
                ? 'bg-blue-600 hover:bg-blue-700' 
                : 'bg-gray-400 cursor-not-allowed'
            }`}
            onClick={handleAplicarFiltros}
            disabled={!hasChanges}
          >
            Aplicar Filtros
          </button>
        </div>
      </div>
    </Dropdown>
  );
};

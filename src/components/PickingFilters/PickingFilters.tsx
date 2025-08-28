import React, { useState } from 'react';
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
  const triggerButton = (
    <button className="relative z-10 block p-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:border-blue-500 focus:ring-opacity-40 focus:ring-blue-300 focus:ring focus:outline-none hover:bg-gray-50">
      <svg className="w-5 h-5 text-gray-800" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
      </svg>
    </button>
  );

  const handleLimpiar = () => {
    onFilterZonaChange('');
    onFilterPrioridadChange('');
    onFilterDepositChange('');
    onFilterLocationChange('');
    onLimpiarFiltros?.();
  };

  return (
    <Dropdown trigger={triggerButton} width="w-80 md:w-96" align="right">
      <div className="px-4 py-3 space-y-4 max-h-[70vh] overflow-y-auto">
        {/* Título */}
        <div className="border-b border-gray-200 pb-2">
          <h3 className="text-sm font-semibold text-gray-900">Filtros Avanzados</h3>
        </div>

        {/* Filtro de Depósito */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Depósito
          </label>
          <select 
            value={filterDeposit}
            onChange={(e) => onFilterDepositChange(e.target.value)}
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
            value={filterLocation}
            onChange={(e) => onFilterLocationChange(e.target.value)}
            placeholder="Ej: A-01-01, B-02-03..."
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Filtro de Zona */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zona
          </label>
          <select 
            value={filterZona}
            onChange={(e) => onFilterZonaChange(e.target.value)}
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
            value={filterPrioridad}
            onChange={(e) => onFilterPrioridadChange(e.target.value)}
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
            Limpiar Filtros
          </button>
        </div>
      </div>
    </Dropdown>
  );
};

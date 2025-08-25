import React from 'react';
import { Dropdown } from '../Dropdown';

interface PickingFiltersProps {
  onFilterChange?: (filters: any) => void;
}

export const PickingFilters: React.FC<PickingFiltersProps> = ({ onFilterChange }) => {
  const triggerButton = (
    <button className="relative z-10 block p-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:border-blue-500 focus:ring-opacity-40 focus:ring-blue-300 focus:ring focus:outline-none hover:bg-gray-50">
      <svg className="w-5 h-5 text-gray-800" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
      </svg>
    </button>
  );

  return (
    <Dropdown trigger={triggerButton} width="w-80 md:w-96" align="right">
      <div className="px-4 py-3 space-y-4 max-h-[70vh] overflow-y-auto">
        {/* Título */}
        <div className="border-b border-gray-200 pb-2">
          <h3 className="text-sm font-semibold text-gray-900">Filtros</h3>
        </div>

        {/* Filtro de Depósito */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Depósito
          </label>
          <select className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Todos los depósitos</option>
            <option value="dep1">Depósito Central</option>
            <option value="dep2">Depósito Norte</option>
            <option value="dep3">Depósito Sur</option>
          </select>
        </div>

        {/* Filtro de Ubicación */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ubicación
          </label>
          <select className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Todas las ubicaciones</option>
            <option value="loc1">A-01-01</option>
            <option value="loc2">A-01-02</option>
            <option value="loc3">B-02-01</option>
          </select>
        </div>

        {/* Filtro de Zona */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zona
          </label>
          <select className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Todas las zonas</option>
            <option value="norte">Zona Norte</option>
            <option value="sur">Zona Sur</option>
            <option value="este">Zona Este</option>
            <option value="oeste">Zona Oeste</option>
            <option value="centro">Zona Centro</option>
          </select>
        </div>

        {/* Filtro de Cliente */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cliente
          </label>
          <select className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Todos los clientes</option>
            <option value="cliente1">Cliente A</option>
            <option value="cliente2">Cliente B</option>
            <option value="cliente3">Cliente C</option>
          </select>
        </div>

        {/* Filtro de Fecha Desde */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha Desde
          </label>
          <input 
            type="date" 
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Filtro de Fecha Hasta */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha Hasta
          </label>
          <input 
            type="date" 
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Botones de acción */}
        <div className="flex gap-2 pt-2 border-t border-gray-200">
          <button 
            className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={() => onFilterChange?.({})}
          >
            Limpiar
          </button>
          <button 
            className="flex-1 px-3 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={() => onFilterChange?.({})}
          >
            Aplicar
          </button>
        </div>
      </div>
    </Dropdown>
  );
};

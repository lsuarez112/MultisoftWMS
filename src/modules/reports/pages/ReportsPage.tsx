import React from 'react';
import { AppLayout } from '@/components';

export default function ReportsPage() {
  return (
    <AppLayout
      title="Reportes"
      subtitle="Análisis, estadísticas y reportes del sistema"
      showBackButton
    >
      <div className="space-y-6">
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-purple-800 mb-2">
            Módulo de Reportes
          </h3>
          <p className="text-purple-700">
            Genera y visualiza reportes, análisis y estadísticas del sistema WMS.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Generados Hoy</h4>
            <p className="text-2xl font-bold text-green-600">8</p>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Pendientes</h4>
            <p className="text-2xl font-bold text-orange-600">2</p>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Favoritos</h4>
            <p className="text-2xl font-bold text-blue-600">5</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-4">Categorías de Reportes</h4>
            <div className="space-y-2">
              <div className="p-2 bg-blue-50 rounded cursor-pointer hover:bg-blue-100">
                <span className="font-medium">Reportes de Ventas</span>
              </div>
              <div className="p-2 bg-green-50 rounded cursor-pointer hover:bg-green-100">
                <span className="font-medium">Reportes de Inventario</span>
              </div>
              <div className="p-2 bg-purple-50 rounded cursor-pointer hover:bg-purple-100">
                <span className="font-medium">Reportes de Órdenes</span>
              </div>
              <div className="p-2 bg-orange-50 rounded cursor-pointer hover:bg-orange-100">
                <span className="font-medium">Reportes de Productividad</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-4">Reportes Recientes</h4>
            <div className="space-y-2">
              <div className="p-2 bg-gray-50 rounded">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Ventas Mensuales</span>
                  <span className="text-xs text-gray-500">Hace 2 horas</span>
                </div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Stock por Ubicación</span>
                  <span className="text-xs text-gray-500">Hace 1 día</span>
                </div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Órdenes Pendientes</span>
                  <span className="text-xs text-gray-500">Hace 3 días</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

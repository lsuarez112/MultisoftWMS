import React from 'react';
import { AppLayout } from '@/components';

export default function PickingPage() {
  return (
    <AppLayout
      title="Picking"
      subtitle="Gestión de picking y preparación de pedidos"
    >
      <div className="space-y-6">
        {/* Contenido principal */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              🚀 Página de Picking
            </h2>
            <p className="text-gray-600 text-lg">
              Aquí se implementará la funcionalidad de gestión de picking
            </p>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-blue-800">
                <strong>Funcionalidades próximas:</strong>
              </p>
              <ul className="text-blue-700 mt-2 space-y-1">
                <li>• Buscador de Documentos a Armar</li>
                <li>• Filtros de búsqueda</li>
                <li>• Ordenamiento de documentos según criterios</li>
                <li>• Ver info del documento como zona, cliente y fecha</li>
                <li>• Integración con configuración de picking segun fechas y busqueda</li>
                <li>• El usuario logueado tiene predefinido filtros de depositos y ubicacion</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold mb-3 text-gray-800">Estado del Sistema</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Órdenes pendientes:</span>
                <span className="font-medium text-orange-600">12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">En proceso:</span>
                <span className="font-medium text-blue-600">5</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Completadas hoy:</span>
                <span className="font-medium text-green-600">28</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold mb-3 text-gray-800">Configuración Activa</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Tipos de documentos:</span>
                <span className="font-medium text-gray-800">3 seleccionados</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estado preparar:</span>
                <span className="font-medium text-gray-800">Configurado</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estado picking:</span>
                <span className="font-medium text-gray-800">Configurado</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

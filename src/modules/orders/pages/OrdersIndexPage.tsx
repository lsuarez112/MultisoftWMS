import React from 'react';
import { AppLayout } from '@/components';

export default function OrdersIndexPage() {
  return (
    <AppLayout
      title="Órdenes"
      subtitle="Gestiona órdenes de trabajo, pedidos y solicitudes"
      showBackButton
    >
      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">
            Módulo de Órdenes
          </h3>
          <p className="text-blue-700">
            Aquí podrás gestionar todas las órdenes de trabajo, pedidos y solicitudes del sistema.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Órdenes Pendientes</h4>
            <p className="text-2xl font-bold text-orange-600">5</p>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">En Proceso</h4>
            <p className="text-2xl font-bold text-blue-600">12</p>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Completadas</h4>
            <p className="text-2xl font-bold text-green-600">28</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

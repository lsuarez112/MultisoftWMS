import React from 'react';
import { AppLayout } from '@/components';

export default function InventoryPage() {
  return (
    <AppLayout
      title="Inventario"
      subtitle="Control de stock, productos y ubicaciones"
      showBackButton
    >
      <div className="space-y-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-green-800 mb-2">
            Módulo de Inventario
          </h3>
          <p className="text-green-700">
            Gestiona el control de stock, productos y ubicaciones del almacén.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Total Productos</h4>
            <p className="text-2xl font-bold text-blue-600">1,234</p>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Ubicaciones</h4>
            <p className="text-2xl font-bold text-purple-600">45</p>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Stock Bajo</h4>
            <p className="text-2xl font-bold text-red-600">3</p>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Productos con Stock Bajo</h4>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-2 bg-red-50 rounded">
              <span>Laptop HP ProBook</span>
              <span className="text-red-600 font-semibold">2 unidades</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-red-50 rounded">
              <span>Mouse Inalámbrico</span>
              <span className="text-red-600 font-semibold">1 unidad</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-red-50 rounded">
              <span>Teclado Mecánico</span>
              <span className="text-red-600 font-semibold">0 unidades</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

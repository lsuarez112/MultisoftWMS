import React from 'react';
import { AppLayout } from '@/components';

export default function SettingsPage() {
  return (
    <AppLayout
      title="Configuración"
      subtitle="Configuración del sistema y preferencias de usuario"
      showBackButton
    >
      <div className="space-y-6">
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Configuración del Sistema
          </h3>
          <p className="text-gray-700">
            Aquí puedes configurar las preferencias del sistema y tu perfil de usuario.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-4">Configuración General</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Idioma
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option>Español</option>
                  <option>English</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Zona Horaria
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option>America/Argentina/Buenos_Aires</option>
                  <option>UTC</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tema
                </label>
                <div className="text-sm text-gray-600">
                  Tema MultiSoft (configurado por defecto)
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-4">Notificaciones</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Notificaciones por email</span>
                <input type="checkbox" className="rounded" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Notificaciones push</span>
                <input type="checkbox" className="rounded" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Alertas de stock bajo</span>
                <input type="checkbox" className="rounded" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Reportes automáticos</span>
                <input type="checkbox" className="rounded" />
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Información del Sistema</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Versión:</span>
              <span className="ml-2 font-medium">1.0.0</span>
            </div>
            <div>
              <span className="text-gray-600">Última actualización:</span>
              <span className="ml-2 font-medium">15/01/2025</span>
            </div>
            <div>
              <span className="text-gray-600">Estado:</span>
              <span className="ml-2 font-medium text-green-600">Activo</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

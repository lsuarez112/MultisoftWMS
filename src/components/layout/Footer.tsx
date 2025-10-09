import { useTheme } from '@/theme/ThemeContext';
import { useAccess } from '@/modules/auth/hooks/useAccess';

export default function Footer() {
  const { theme } = useTheme();
  const { hasAccess } = useAccess();
  
  return (
    <footer 
      className="text-white py-8 mt-auto"
      style={{ backgroundColor: theme.palette.primary.main }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     {/* Información de la empresa */}
           <div>
             <h3 className="text-lg font-semibold mb-4">MultiSoft WMS</h3>
             <p className="text-gray-100 text-sm">
               Sistema de gestión de almacenes moderno y eficiente para optimizar 
               tus operaciones logísticas.
             </p>
           </div>
          
                    {/* Enlaces rápidos */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Enlaces Rápidos</h3>
            <ul className="space-y-2 text-sm">
              {hasAccess('picking') && (
                <li>
                  <a href="/pickingPage" className="text-gray-100 hover:text-white transition-colors">
                    Picking
                  </a>
                </li>
              )}
              {hasAccess('pickingControl') && (
                <li>
                  <a href="/pickingPage/control" className="text-gray-100 hover:text-white transition-colors">
                    Picking Control
                  </a>
                </li>
              )}
              {hasAccess('packing') && (
                <li>
                  <a href="/packingPage" className="text-gray-100 hover:text-white transition-colors">
                    Armado
                  </a>
                </li>
              )}
              {hasAccess('packingControl') && (
                <li>
                  <a href="/packingPage/control" className="text-gray-100 hover:text-white transition-colors">
                    Control Armado
                  </a>
                </li>
              )}
              {hasAccess('remitos') && (
                <li>
                  <a href="/remitoPage" className="text-gray-100 hover:text-white transition-colors">
                    Remito
                  </a>
                </li>
              )}
              <li>
                <a href="/settingsPage" className="text-gray-100 hover:text-white transition-colors">
                  Configuraciones
                </a>
              </li>
            </ul>
          </div>
          
                     {/* Información de contacto */}
           <div>
             <h3 className="text-lg font-semibold mb-4">Contacto</h3>
             <div className="space-y-2 text-sm text-gray-100">
               <p>Email: ventas@multisoft.com.ar</p>
               <p>Teléfono: +54 (0351) 4257579</p>
               <p>Soporte: soporte@multisoft.com</p>
             </div>
           </div>
        </div>
        
                 {/* Línea divisoria y copyright */}
         <div className="border-t border-white/20 mt-8 pt-6">
           <div className="flex justify-center">
             <p className="text-sm text-gray-100">
               © 2024 MultiSoft WMS. Todos los derechos reservados.
             </p>
           </div>
         </div>
      </div>
    </footer>
  );
}

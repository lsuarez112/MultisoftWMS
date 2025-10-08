import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSCardContent,
  MTSButton,
  MTSBadge,
  MTSInput,
  AppLayout,
  MTSIcon,
  MTSScanner
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import { PickingDataProcessor } from '@/modules/picking/api/picking.api';
import { ItemCardLoader, ItemCard, type OrderItem } from '@/modules/picking/components';
import BarcodeScanner from 'react-qr-barcode-scanner';

// Estado inicial vacío para los items
const initialItems: OrderItem[] = [];

// Componente ItemModal extraído para evitar re-renderizados
interface ItemModalProps {
  selectedItem: OrderItem | null;
  scannedLocation: string;
  setScannedLocation: (value: string) => void;
  scannedQuantity: number;
  setScannedQuantity: (value: number) => void;
  itemObservation: string;
  setItemObservation: (value: string) => void;
  locationValidated: boolean;
  articleValidated: boolean;
  validatingLocation: boolean;
  validatingArticle: boolean;
  theme: any;
  showScanner: boolean;
  scannerMode: 'location' | 'article' | null;
  isScanning: boolean;
  lastScannedValue: string;
  scannerError: string;
  pickingId: string | null;
  permitirPickearMasQueIndicada: boolean;
  handleScannerToggle: (mode?: 'location' | 'article') => void;
  handleCloseModal: () => void;
  validateLocation: (location: string) => Promise<boolean>;
  validateArticle: (article: string) => Promise<boolean>;
  savePickedItem: () => Promise<boolean>;
  setIsScanning: (value: boolean) => void;
  setLastScannedValue: (value: string) => void;
  setScannerError: (value: string) => void;
  setShowScanner: (value: boolean) => void;
  setScannerMode: (value: 'location' | 'article' | null) => void;
  showNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const ItemModal = React.memo(({ 
  selectedItem, 
  scannedLocation, 
  setScannedLocation, 
  scannedQuantity, 
  setScannedQuantity, 
  itemObservation, 
  setItemObservation, 
  locationValidated, 
  articleValidated, 
  validatingLocation, 
  validatingArticle, 
  theme, 
  showScanner, 
  scannerMode, 
  isScanning, 
  lastScannedValue, 
  scannerError, 
  pickingId, 
  permitirPickearMasQueIndicada,
  handleScannerToggle, 
  handleCloseModal, 
  validateLocation, 
  validateArticle, 
  savePickedItem,
  setIsScanning,
  setLastScannedValue,
  setScannerError,
  setShowScanner,
  setScannerMode,
  showNotification 
}: ItemModalProps) => {
  if (!selectedItem) return null;

  // Lógica de habilitación progresiva
  const isArticleEnabled = locationValidated;
  
  // Lógica para el botón Aceptar y mensaje de cantidad
  const isAcceptEnabled = locationValidated; // Se habilita después de escanear ubicación
  const isQuantityInsufficient = locationValidated && scannedQuantity > 0 && scannedQuantity < selectedItem.cantidad && !permitirPickearMasQueIndicada;

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
      {/* Contenedor de la modal con bordes redondeados y sombra */}
      <div 
        className="bg-white rounded-lg w-full max-w-lg flex flex-col shadow-2xl"
        style={{ 
          maxHeight: '90vh',
          scrollbarGutter: 'stable'
        }}
      >
        {/* HEADER FIJO */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 flex-shrink-0">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold leading-tight" style={{ color: theme.palette.text.primary }}>
              Fecha y Hora de Picking
            </h2>
            <p className="text-xs leading-tight" style={{ color: theme.palette.text.secondary }}>
              {new Date().toLocaleString('es-ES')}
            </p>
          </div>
          <button
            onClick={handleCloseModal}
            className="text-gray-500 hover:text-gray-700 transition-colors p-1 flex-shrink-0 ml-2 cursor-pointer"
            aria-label="Cerrar modal"
          >
            <MTSIcon name="close" size="small" />
          </button>
        </div>

        {/* BODY CON SCROLL */}
        <div 
          className="flex-1 overflow-y-auto px-4 py-4"
          style={{ 
            scrollbarGutter: 'stable'
          }}
        >
          {/* Info del ítem: Código + Descripción */}
          <div className="mb-4">
            <div className="flex items-baseline gap-2 mb-2">
              <h3 className="font-semibold text-base whitespace-nowrap" style={{ color: theme.palette.text.primary }}>
                {selectedItem.codigo}
              </h3>
              <p 
                className="text-sm truncate flex-1" 
                style={{ color: theme.palette.text.secondary }}
                title={selectedItem.descripcion}
              >
                {selectedItem.descripcion}
              </p>
            </div>

            {/* Badges tipo chip (mismos que en la card) */}
            <div className="grid grid-cols-2 gap-2">
              {/* Chip: Cantidad */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Cantidad a Pickear: ${selectedItem.cantidad}`}
                aria-label={`Cantidad a pickear: ${selectedItem.cantidad}`}
              >
                <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap">
                  {selectedItem.cantidad}
                </span>
              </div>

              {/* Chip: Ubicación */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Ubicación: ${selectedItem.ubicacion || 'Sin ubicación'}`}
                aria-label={`Ubicación: ${selectedItem.ubicacion || 'Sin ubicación'}`}
              >
                <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate">
                  {selectedItem.ubicacion || 'N/A'}
                </span>
              </div>

              {/* Chip: Depósito */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Depósito: ${selectedItem.deposito}`}
                aria-label={`Depósito: ${selectedItem.deposito}`}
              >
                <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap">
                  {selectedItem.deposito}
                </span>
              </div>

              {/* Chip: Marca/Lote */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Marca/Lote: ${selectedItem.marca || 'N/A'}`}
                aria-label={`Marca o lote: ${selectedItem.marca || 'N/A'}`}
              >
                <MTSIcon name="tag" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate">
                  {selectedItem.marca || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Controles de escaneo */}
          <div className="space-y-4">
            {/* Escanear Ubicación */}
            <div>
              <label className="block text-sm font-medium mb-2 gap-2" style={{ color: theme.palette.text.primary }}>
                Escanee Ubicación 
                {validatingLocation && <span className="text-blue-600">⏳</span>}
                {locationValidated && !validatingLocation && <span className="text-green-600">✓</span>}
              </label>
              <div className="flex gap-2">
                <MTSInput
                  value={scannedLocation}
                  onChange={(e) => {
                    setScannedLocation(e.target.value);
                  }}
                  onBlur={(e) => {
                    // Validar automáticamente al salir del campo si hay valor
                    if (e.target.value && !scannerMode) {
                      validateLocation(e.target.value);
                    }
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' || e.charCode === 13) {
                      e.preventDefault();
                      if (scannedLocation && !scannerMode) {
                        validateLocation(scannedLocation);
                        // Salir del foco para evitar doble validación
                        e.currentTarget.blur();
                      }
                    }
                  }}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => {
                        if (scannedLocation && !scannerMode) {
                          validateLocation(scannedLocation);
                        }
                      }}
                      disabled={validatingLocation || !scannedLocation.trim()}
                      className="p-1 hover:bg-gray-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Validar ubicación"
                    >
                      <MTSIcon 
                        name="check" 
                        size="small" 
                        className={validatingLocation ? "animate-spin" : ""}
                      />
                    </button>
                  }
                  placeholder="Escanee o escriba Ubicación (Enter para validar)"
                  size="small"
                  fullWidth
                  className={`${
                    validatingLocation
                      ? 'border-blue-300 bg-blue-50'
                      : locationValidated
                        ? 'border-green-500 bg-green-50'
                        : ''
                  }`}
                />
                <MTSButton
                  variant="outline"
                  size="small"
                  onClick={() => handleScannerToggle('location')}
                  disabled={validatingLocation}
                  className="px-3"
                >
                  <MTSIcon name="barcode" size="small" />
                </MTSButton>
                <MTSButton
                  variant="outline"
                  size="small"
                  onClick={() => handleScannerToggle('location')}
                  disabled={validatingLocation}
                  className="px-3"
                >
                  <MTSIcon name="qr-code-scan" size="small" />
                </MTSButton>
              </div>
            </div>

            {/* Cantidad Escaneada */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                Cantidad Escaneada
                {validatingArticle && <span className="text-blue-600">⏳</span>}
                {articleValidated && !validatingArticle && <span className="text-green-600">✓</span>}
              </label>
              <div className="flex gap-2">
                <MTSInput
                  type="number"
                  value={scannedQuantity.toString()}
                  readOnly
                  disabled={!locationValidated}
                  size="small"
                  fullWidth
                  className={`${
                    !locationValidated 
                      ? 'border-gray-200 bg-gray-100 text-gray-400' 
                      : 'border-gray-300 bg-gray-50 text-gray-700'
                  }`}
                />
                <div className="flex gap-1">
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={() => {
                      const maxQuantity = permitirPickearMasQueIndicada ? Infinity : selectedItem.cantidad;
                      const newQuantity = Math.min(scannedQuantity + 1, maxQuantity);
                      setScannedQuantity(newQuantity);
                    }}
                    disabled={!locationValidated || (!permitirPickearMasQueIndicada && scannedQuantity >= selectedItem.cantidad)}
                    className="px-3"
                  >
                    +
                  </MTSButton>
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={() => {
                      const newQuantity = Math.max(scannedQuantity - 1, 0);
                      setScannedQuantity(newQuantity);
                    }}
                    disabled={!locationValidated || scannedQuantity <= 0}
                    className="px-3"
                  >
                    -
                  </MTSButton>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {!locationValidated 
                  ? "Complete la validación de ubicación primero"
                  : selectedItem.cantidadPicked > 0
                    ? `Cantidad requerida: ${selectedItem.cantidad} unidades (Ya piqueado: ${selectedItem.cantidadPicked})`
                    : `Cantidad requerida: ${selectedItem.cantidad} unidades`
                }
              </p>
            </div>

            {/* Botones de escaneo de artículo */}
            <div className="flex gap-2 justify-center">
              <MTSButton
                variant="outline"
                size="small"
                onClick={() => handleScannerToggle('article')}
                disabled={!isArticleEnabled || validatingArticle}
                className="flex items-center gap-2 flex-1"
              >
                <MTSIcon name="barcode" size="small" />
                Código de Barras
              </MTSButton>
              <MTSButton
                variant="outline"
                size="small"
                onClick={() => handleScannerToggle('article')}
                disabled={!isArticleEnabled || validatingArticle}
                className="flex items-center gap-2 flex-1"
              >
                <MTSIcon name="qr-code-scan" size="small" />
                QR Code
              </MTSButton>
            </div>

            {/* Observación del Artículo */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                Observación del Artículo
              </label>
              <textarea
                key={`observation-${selectedItem.id}`}
                value={itemObservation}
                onChange={(e) => {
                  setItemObservation(e.target.value);
                }}
                onBlur={() => {
                  // Validación adicional si es necesaria
                }}
                onKeyPress={() => {
                  // No hacer preventDefault aquí para permitir salto de línea en textarea
                }}
                placeholder={locationValidated ? "Agregar observaciones... (Ctrl+Enter para guardar)" : "Complete la validación de ubicación primero"}
                rows={3}
                disabled={!locationValidated}
                className={`w-full px-3 py-2 border rounded-md text-sm resize-none ${
                  !locationValidated 
                    ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'border-gray-300 cursor-text'
                }`}
              />
            </div>
          </div>

          {/* Mensaje de cantidad insuficiente */}
          {isQuantityInsufficient && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ Cantidad escaneada ({scannedQuantity}) menor a la solicitada ({selectedItem.cantidad})
              </p>
            </div>
          )}
        </div>

        {/* FOOTER STICKY */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-gray-200 flex-shrink-0 bg-white rounded-b-lg">
          <MTSButton
            variant="outline"
            size="small"
            onClick={handleCloseModal}
            disabled={validatingLocation || validatingArticle}
          >
            Cancelar
          </MTSButton>
          <MTSButton
            variant="primary"
            size="small"
            onClick={savePickedItem}
            disabled={!isAcceptEnabled || validatingLocation || validatingArticle}
          >
            Aceptar
          </MTSButton>
        </div>
      </div>

      {/* Modal de escáner en pantalla completa */}
      {showScanner && (
          <div className="fixed inset-0 z-50 bg-black">
            {/* Botón de cerrar en la esquina superior izquierda */}
            <button
              onClick={() => handleScannerToggle()}
              className="absolute top-4 left-4 z-10 w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition-colors duration-200 shadow-lg"
              aria-label="Cerrar escáner"
            >
              <MTSIcon name="close" size="medium" />
            </button>

            {/* Header con información del modo */}
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
              <div className="bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-800">
                  {scannerMode === 'location' ? 'Escaneando Ubicación' : 'Escaneando Artículo'}
                </h3>
                <p className="text-sm text-gray-600">
                  {scannerMode === 'location' 
                    ? 'Apunte la cámara hacia el código de la ubicación' 
                    : 'Apunte la cámara hacia el código del artículo'}
                </p>
              </div>
            </div>

            {/* Indicador de estado de escaneo */}
            {isScanning && (
              <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-10">
                <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
                  <p className="text-sm font-medium">✅ Código detectado: {lastScannedValue}</p>
                </div>
              </div>
            )}

            {/* Error del escáner */}
            {scannerError && (
              <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-10">
                <div className="bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg">
                  <p className="text-sm font-medium">❌ {scannerError}</p>
                </div>
              </div>
            )}

            {/* Mira de escaneo centrada */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
              <div className="relative">
                {/* Marco de la mira */}
                <div className="w-64 h-64 border-4 border-white rounded-lg shadow-2xl">
                  {/* Esquinas de la mira */}
                  <div className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
                  <div className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
                  <div className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
                  <div className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-white rounded-br-lg"></div>
                  
                  {/* Punto central con animación */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full animate-pulse shadow-lg"></div>
                </div>
                
                {/* Texto de instrucción en la mira */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-white text-center">
                  <p className="text-sm font-medium">Apunta aquí</p>
                </div>
              </div>
            </div>

            {/* Cámara de fondo */}
            <div className="absolute inset-0">
              <BarcodeScanner
                width="100%"
                height="100%"
              onUpdate={async (err: any, result: any) => {
                if (result) {
                  const scannedText = result.text;
                  
                  // Mostrar en consola el valor escaneado
                  
                  // Actualizar estados
                  setIsScanning(true);
                  setLastScannedValue(scannedText);
                  setScannerError('');
                  
                  // Manejar según el modo del escáner
                  if (scannerMode === 'location') {
                    // 1) Colocar el valor en el input de ubicación
                    setScannedLocation(scannedText);
                    
                    // 2) Ejecutar el endpoint de validación
                    const isValid = await validateLocation(scannedText);
                    
                    // 3) Los controles de artículo se habilitarán automáticamente si la validación es exitosa
                    
                    // Cerrar el escáner después de escanear ubicación
                    setShowScanner(false);
                    setScannerMode(null);
                    
                  } else if (scannerMode === 'article') {
                    // Solo escanear artículo si la ubicación ya está validada
                    if (!locationValidated) {
                      showNotification('⚠️ Primero debe escanear la ubicación', 'warning');
                      return;
                    }
                    
                    // Escanear artículo y validar cantidad
                    const isValid = await validateArticle(scannedText);
                    
                    // Cerrar el escáner después de escanear artículo
                    setShowScanner(false);
                    setScannerMode(null);
                    
                  } else {
                    // Modo por defecto (ubicación) - solo si no hay modo específico
                    setScannedLocation(scannedText);
                    await validateLocation(scannedText);
                    
                    // Cerrar el escáner después de escanear
                    setShowScanner(false);
                    setScannerMode(null);
                  }
                  
                } else if (err) {
                  if (err.message && !err.message.includes('No MultiFormat Readers')) {
                    setScannerError(`Error: ${err.message}`);
                  }
                } else {
                  // No hay resultado ni error - cámara activa pero no detectando
                  setIsScanning(false);
                }
              }}
              />
            </div>
          </div>
        )}
    </div>
  );
});

interface OrderInfo {
  numero: string;
  cliente: string;
  fecha: string;
  estado: string;
  totalItems: number;
  itemsCompletados: number; // Ahora representa cantidad total piqueada
  cantidadTotalSolicitada: number; // Nueva propiedad para el total solicitado
  location?: string; // Ubicación del picking
}

export default function PickingItemsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { showNotification, NotificationComponent } = useNotification();

  // Estados
  const [items, setItems] = useState<OrderItem[]>(initialItems);
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Estados para el escáner de códigos QR/barras
  const [showScanner, setShowScanner] = useState(false);
  const [scannerError, setScannerError] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [lastScannedValue, setLastScannedValue] = useState<string>('');
  const [scannerMode, setScannerMode] = useState<'location' | 'article' | null>(null);

  // Estados para los controles de escaneo (movidos fuera del modal para que persistan)
  const [scannedLocation, setScannedLocation] = useState('');
  const [scannedQuantity, setScannedQuantity] = useState(0); // Cantidad escaneada (informativa)
  const [itemObservation, setItemObservation] = useState('');
  const [locationValidated, setLocationValidated] = useState(false);
  const [articleValidated, setArticleValidated] = useState(false);
  const [validatingLocation, setValidatingLocation] = useState(false);
  const [validatingArticle, setValidatingArticle] = useState(false);

  // Estado para la configuración de permitir pickear más que la indicada
  const [permitirPickearMasQueIndicada, setPermitirPickearMasQueIndicada] = useState<boolean>(false);
  

  // Obtener parámetros de la URL
  const pickingId = searchParams.get('picking');

  // Estados para el flujo de carga de datos
  const [showItemLoaders, setShowItemLoaders] = useState(true);

  // Estados para ordenamiento
  const [sortField, setSortField] = useState<'ubicacion' | 'codigo' | 'cantidad' | 'estado' | 'deposito' | 'marca'>('ubicacion');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Estados para modales de confirmación
  const [showConfirmFinish, setShowConfirmFinish] = useState(false);
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);

  // Estados para la ubicación de armado
  const [assemblyLocation, setAssemblyLocation] = useState('');
  const [showAssemblyScanner, setShowAssemblyScanner] = useState(false);
  const [assemblyScannerMode, setAssemblyScannerMode] = useState<'barcode' | 'qr' | null>(null);
  const [assemblyScannerError, setAssemblyScannerError] = useState<string>('');
  const [isAssemblyScanning, setIsAssemblyScanning] = useState(false);

  // Funciones para manejar confirmaciones
  const handleConfirmFinish = async () => {
    if (!pickingId) {
      showNotification('Error: No hay picking ID disponible', 'error');
      setShowConfirmFinish(false);
      return;
    }

    // Validar que se haya ingresado la ubicación de armado
    if (!assemblyLocation.trim()) {
      showNotification('Debe ingresar la ubicación de armado', 'warning');
      setShowConfirmFinish(false);
      return;
    }

    try {
      // Extraer prefijo y número del pickingId (formato: "prefix-number")
      const [prefix, number] = pickingId.split('-');
      
      if (!prefix || !number) {
        showNotification('Error: Formato de picking ID inválido', 'error');
        setShowConfirmFinish(false);
        return;
      }


      const response = await API.picking.closePicking({ 
        prefix, 
        number, 
        pickingLocation: assemblyLocation.trim() 
      });

      if (response.status === 'OK') {
        showNotification('Picking finalizado exitosamente', 'success');
        
        // Cerrar el modal de confirmación
        setShowConfirmFinish(false);
        
        // Redirigir a la página de picking después de 2 segundos
        setTimeout(() => {
          navigate('/pickingPage');
        }, 2000);
      } else {
        showNotification(response.statusMsg || 'Error al finalizar el picking', 'error');
        setShowConfirmFinish(false);
      }
    } catch (error) {
      console.error('❌ Error al cerrar picking:', error);
      showNotification('Error de conexión al finalizar el picking', 'error');
      setShowConfirmFinish(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!pickingId) {
      showNotification('Error: No hay picking ID disponible', 'error');
      setShowConfirmCancel(false);
      return;
    }

    try {
      // Extraer prefijo y número del pickingId (formato: "prefix-number")
      const [prefix, number] = pickingId.split('-');
      
      if (!prefix || !number) {
        showNotification('Error: Formato de picking ID inválido', 'error');
        setShowConfirmCancel(false);
        return;
      }


      const response = await API.picking.cancelPicking({ prefix, number });

      if (response.status === 'OK') {
        showNotification('Picking cancelado exitosamente', 'success');
        
        // Cerrar el modal de confirmación
        setShowConfirmCancel(false);
        
        // Redirigir a la página de picking después de 2 segundos
        setTimeout(() => {
          navigate('/pickingPage');
        }, 2000);
      } else {
        showNotification(response.statusMsg || '❌ Error al cancelar el picking', 'error');
        setShowConfirmCancel(false);
      }
    } catch (error) {
      console.error('❌ Error al cancelar picking:', error);
      showNotification('❌ Error de conexión al cancelar el picking', 'error');
      setShowConfirmCancel(false);
    }
  };

  // Función para manejar el botón "Copiar Mensaje"
  const handleCopyMessage = async () => {
    try {
      if (!pickingId) {
        showNotification('Error: No hay picking ID disponible', 'error');
        return;
      }

      // Extraer prefijo y número del pickingId (formato: "prefix-number")
      const [prefix, number] = pickingId.split('-');
      
      if (!prefix || !number) {
        showNotification('Error: Formato de picking ID inválido', 'error');
        return;
      }

      const response = await API.picking.getPickingInformation(prefix, number);

      if (response.status === 'OK' && response.data?.items) {
        // Generar mensaje de faltante
        const message = API.picking.generateShortageMessage(response.data.items);
        
        // Copiar al portapapeles
        await API.picking.copyToClipboard(message);
        
        // Mostrar mensaje de éxito
        showNotification('Mensaje de faltante copiado al portapapeles', 'success');
      } else {
        showNotification('Error: No se pudo obtener la información del picking', 'error');
      }
    } catch (error) {
      console.error('❌ Error al obtener información del picking:', error);
      showNotification('Error al procesar la información del picking', 'error');
    }
  };

  // Función para cargar configuración del usuario
  const cargarConfiguracionUsuario = async () => {
    try {
      const response = await API.auth.me();
      if (response.status === 'OK' && response.user?.picking?.permitirPickearMasQueIndicada !== undefined) {
        setPermitirPickearMasQueIndicada(response.user.picking.permitirPickearMasQueIndicada);
      }
    } catch (error) {
      console.error('Error al cargar configuración del usuario:', error);
    }
  };

  // useEffect: Cargar configuración del usuario al montar el componente
  useEffect(() => {
    cargarConfiguracionUsuario();
  }, []);

  // useEffect: Cargar datos de picking cuando el componente se monta
  useEffect(() => {
    if (pickingId) {
      cargarDatosPicking();
    }
  }, [pickingId]);



    // Función para cargar datos de picking
  const cargarDatosPicking = async () => {
    setShowItemLoaders(true);
    try {
      let apiParams: any = {};
      
      if (pickingId) {
        // Separar prefix y number del formato "7-00000001"
        const [prefix, number] = pickingId.split('-');
        
        if (prefix && number) {
          apiParams.prefix = prefix;
          apiParams.number = number;
        }
      }
      
      const pickingResponse = await API.picking.getPickingData(apiParams);
      
      if (pickingResponse.status === 'OK' && pickingResponse.data) {
        // Procesar el picking usando PickingDataProcessor
        if (pickingResponse.data.pickings && pickingResponse.data.pickings.length > 0) {
          const picking = pickingResponse.data.pickings[0]; // Tomamos el primer picking
          const pickingConsolidado = PickingDataProcessor.procesarPicking(picking);

          // Actualizar orderInfo con los datos reales del picking
          setOrderInfo({
            numero: `${pickingConsolidado.tipo} - ${pickingConsolidado.prefix.toString().padStart(4, '0')}-${pickingConsolidado.number}`,
            cliente: pickingConsolidado.clientes,
            fecha: pickingConsolidado.fecha ? new Date(pickingConsolidado.fecha).toLocaleDateString('es-ES') : new Date().toLocaleDateString('es-ES'),
            estado: pickingConsolidado.estado || 'En Pickeo',
            totalItems: pickingConsolidado.totalItems || 0,
            itemsCompletados: 0, // Se calculará después de procesar los items
            cantidadTotalSolicitada: 0, // Se calculará después de procesar los items
            location: pickingConsolidado.location
          });

          // Convertir itemsConsolidados a OrderItem[] para setItems
          if (pickingConsolidado.itemsConsolidados && pickingConsolidado.itemsConsolidados.length > 0) {
            
            const itemsReales = pickingConsolidado.itemsConsolidados.map(item => {
              // Buscar el item original en los documentos para obtener datos de picking
              let pickedQuantity = 0;
              let observation = '';
              let calculatedStock = 0;
              
              // Buscar en todos los documentos para encontrar el item con datos de picking
              let hasPriority = false;
              for (const doc of pickingConsolidado.documentos) {
                const foundItems = doc.items.filter(detail => detail.code === item.code);
                if (foundItems.length > 0) {
                  // Buscar el primer registro que tenga observación o cantidad piqueada
                  const itemWithData = foundItems.find(detail => 
                    (detail.pickingObs && detail.pickingObs.trim() !== '') || 
                    (detail.picked && detail.picked > 0)
                  ) || foundItems[0]; // Si no hay ninguno con datos, tomar el primero
                  
                  pickedQuantity = itemWithData.picked || 0;
                  observation = itemWithData.pickingObs || '';
                  calculatedStock = itemWithData.calculatedStock || 0;
                  hasPriority = itemWithData.hasPriority || false;
                  
                  break; // Usar el primer documento que tenga el item
                }
              }
              
              // Calcular el estado basado en las cantidades
              const estadoCalculado = calcularEstadoItem(pickedQuantity, item.quantity);
              
              return {
                id: `${item.code}-${item.alternativeCode || 'ALT'}-${item.brand || 'PROV'}`,
                codigo: item.code,
                nombre: item.description,
                descripcion: item.description,
                cantidad: item.quantity,
                cantidadPicked: pickedQuantity,
                ubicacion: item.location,
                estado: 'Activo',
                pickingStatus: estadoCalculado, // Usar el estado calculado
                deposito: item.deposit,
                marca: item.brand,
                // Agregar campos adicionales para el modal
                observation: observation,
                calculatedStock: calculatedStock,
                hasPriority: hasPriority
              };
            });

            setItems(itemsReales);
            setShowItemLoaders(false);

            // Actualizar itemsCompletados después de procesar los items
            // Calcular por cantidad total piqueada vs cantidad total requerida
            const cantidadTotalPiqueada = itemsReales.reduce((total, item) => total + item.cantidadPicked, 0);
            const cantidadTotalRequerida = itemsReales.reduce((total, item) => total + item.cantidad, 0);
            

            setOrderInfo(prev => prev ? {
              ...prev,
              itemsCompletados: cantidadTotalPiqueada,
              cantidadTotalSolicitada: cantidadTotalRequerida
            } : null);
          } else {
            // Si no hay items consolidados, establecer array vacío
            setItems([]);
            setShowItemLoaders(false);
          }
        } else {
          // Fallback si no hay pickings
          setOrderInfo({
            numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
            cliente: 'Sin picking disponible',
            fecha: new Date().toLocaleDateString('es-ES'),
            estado: 'Sin datos',
            totalItems: 0,
            itemsCompletados: 0,
            cantidadTotalSolicitada: 0,
            location: undefined
          });
          setShowItemLoaders(false);
        }
      }
      
    } catch (error) {
      showNotification('Error al cargar los datos del picking', 'error');
      
      // Fallback en caso de error - establecer arrays vacíos
      setItems([]);
      setShowItemLoaders(false);
      setOrderInfo({
        numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
        cliente: 'Error al cargar datos',
        fecha: new Date().toLocaleDateString('es-ES'),
        estado: 'Error',
        totalItems: 0,
        itemsCompletados: 0,
        cantidadTotalSolicitada: 0,
        location: undefined
      });
    } finally {
      setLoading(false);
    }
  };

  // Función para calcular el estado del item basado en las cantidades
  const calcularEstadoItem = (cantidadPicked: number, cantidadSolicitada: number): string => {
    if (cantidadPicked === 0) {
      return 'A Piquear';
    } else if (cantidadPicked < cantidadSolicitada) {
      return 'Incompleto/Piqueando';
    } else if (cantidadPicked >= cantidadSolicitada) {
      return 'Completo';
    }
    return 'A Piquear'; // Fallback
  };

  const handleItemClick = (item: OrderItem) => {
    setSelectedItem(item);
    
    // Inicializar estados con datos existentes del item
    if (item.cantidadPicked > 0) {
      // Si el item ya tiene cantidad piqueada, inicializar con esos datos
      setScannedQuantity(item.cantidadPicked);
      setLocationValidated(true); // Asumir que la ubicación ya fue validada
      setArticleValidated(true); // Asumir que el artículo ya fue validado
      // Establecer la ubicación del item como valor inicial
      setScannedLocation(item.ubicacion || '');
    } else {
      // Si es un item nuevo, inicializar en cero
      setScannedQuantity(0);
      setLocationValidated(false);
      setArticleValidated(false);
      setScannedLocation(''); // Asegurar que esté vacío para permitir entrada manual
    }
    
    // Inicializar observación si existe
    setItemObservation(item.observation || '');
    
    setShowModal(true);
  };

  // Función para recargar los items del picking
  const loadPickingItems = async () => {
    if (!pickingId) return;

    try {
      const response = await API.picking.getPickingData({
        prefix: pickingId.split('-')[0],
        number: pickingId.split('-')[1]
      });

      if (response.status === 'OK' && response.data?.pickings && response.data.pickings.length > 0) {
        const pickingConsolidado = PickingDataProcessor.procesarPicking(response.data.pickings[0]);
        
        // Convertir itemsConsolidados a OrderItem[]
        if (pickingConsolidado.itemsConsolidados && pickingConsolidado.itemsConsolidados.length > 0) {
          
          const itemsReales = pickingConsolidado.itemsConsolidados.map((item: any) => {
            // Buscar el item original en los documentos para obtener datos de picking
            let pickedQuantity = 0;
            let observation = '';
            let calculatedStock = 0;
            
            
            // Buscar en todos los documentos para encontrar el item con datos de picking
            let hasPriority = false;
            for (const doc of pickingConsolidado.documentos) {
              const foundItems = doc.items.filter((detail: any) => detail.code === item.code);
              if (foundItems.length > 0) {
                
                // Buscar el primer registro que tenga observación o cantidad piqueada
                const itemWithData = foundItems.find((detail: any) => 
                  (detail.pickingObs && detail.pickingObs.trim() !== '') || 
                  (detail.picked && detail.picked > 0)
                ) || foundItems[0]; // Si no hay ninguno con datos, tomar el primero
                
                pickedQuantity = itemWithData.picked || 0;
                observation = itemWithData.pickingObs || '';
                calculatedStock = itemWithData.calculatedStock || 0;
                hasPriority = itemWithData.hasPriority || false;
                
                
                break; // Usar el primer documento que tenga el item
              }
            }
            
            // Si no hay cantidad piqueada ni observación, mantener valores por defecto
            if (pickedQuantity === 0 && !observation) {
              // Los valores ya están inicializados correctamente
            }
            
            // Calcular el estado basado en las cantidades
            const estadoCalculado = calcularEstadoItem(pickedQuantity, item.quantity);
            
            
            return {
              id: `${item.code}-${item.alternativeCode || 'ALT'}-${item.brand || 'PROV'}`,
              codigo: item.code,
              nombre: item.description,
              descripcion: item.description,
              cantidad: item.quantity,
              cantidadPicked: pickedQuantity,
              ubicacion: item.location,
              estado: 'Activo',
              pickingStatus: estadoCalculado, // Usar el estado calculado
              deposito: item.deposit,
              marca: item.brand,
              observation: observation,
              calculatedStock: calculatedStock,
              hasPriority: hasPriority
            };
          });

          setItems(itemsReales);

          // Actualizar itemsCompletados después de recargar los items
          // Calcular por cantidad total piqueada vs cantidad total requerida
          const cantidadTotalPiqueada = itemsReales.reduce((total, item) => total + item.cantidadPicked, 0);
          const cantidadTotalRequerida = itemsReales.reduce((total, item) => total + item.cantidad, 0);
          

          setOrderInfo(prev => prev ? {
            ...prev,
            itemsCompletados: cantidadTotalPiqueada,
            cantidadTotalSolicitada: cantidadTotalRequerida
          } : null);
        } else {
          setItems([]);
        }
      }
    } catch (error) {
      console.error('❌ Error al recargar items:', error);
      showNotification('Error al recargar los items', 'error');
    }
  };

  // Función para limpiar estados cuando se cierre el modal
  const handleCloseModal = useCallback(() => {
    setShowModal(false);
    // Limpiar estados de escaneo cuando se cierre el modal
    setScannedLocation('');
    setScannedQuantity(0);
    setItemObservation('');
    setLocationValidated(false);
    setArticleValidated(false);
    setValidatingLocation(false);
    setValidatingArticle(false);
    setScannerMode(null); // Resetear modo del escáner
    setSelectedItem(null); // Limpiar item seleccionado
  }, []);

  // Función para validar ubicación usando la API
  const validateLocation = useCallback(async (location: string) => {
    if (!location.trim()) {
      setLocationValidated(false);
      return false;
    }

    setValidatingLocation(true);
    
    try {
      const requestData = {
        location: location.trim(),
        code: selectedItem?.codigo || '',
        prefix: pickingId ? pickingId.split('-')[0] : undefined,
        number: pickingId ? pickingId.split('-')[1] : undefined
      };
      
      const response = await API.picking.validateItemLocation(requestData);

      if (response.status === 'OK') {
        const isValid = response.data?.isValid || false;
        setLocationValidated(isValid);

        if (isValid) {
          showNotification('Ubicación validada correctamente', 'success');
        } else {
          showNotification('Ubicación no válida para este artículo', 'error');
        }
        return isValid;
      } else {
        setLocationValidated(false);
        showNotification(response.statusMsg || 'Error al validar ubicación', 'error');
        return false;
      }
    } catch (error) {
      console.error('Error en validateLocation:', error);
      setLocationValidated(false);
      showNotification('Error de conexión al validar ubicación', 'error');
      return false;
    } finally {
      setValidatingLocation(false);
    }
  }, [selectedItem, pickingId, showNotification]);

  // Función para validar artículo y cantidad
  const validateArticle = useCallback(async (article: string) => {
    if (!article.trim()) {
      setArticleValidated(false);
      return false;
    }

    setValidatingArticle(true);
    try {
      const requestData = {
        code: selectedItem?.codigo || '',
        prefix: pickingId ? pickingId.split('-')[0] : undefined,
        number: pickingId ? pickingId.split('-')[1] : undefined,
        scanCode: article.trim() // Código escaneado del artículo
      };
      
      const response = await API.picking.validateQuantity(requestData);

      if (response.status === 'OK') {
        const isValid = response.data?.isValid || false;
        const quantityToAdd = response.data?.quantity || 0; // Cantidad a sumar desde la respuesta
        
        setArticleValidated(isValid);
        
        if (isValid && quantityToAdd > 0) {
          // Sumar la cantidad a la cantidad actual
          setScannedQuantity(prevQuantity => prevQuantity + quantityToAdd);
          showNotification(`✅ Artículo validado. Se sumaron ${quantityToAdd} unidades`, 'success');
        } else if (isValid) {
          showNotification('✅ Artículo validado', 'success');
        } else {
          showNotification(response.data?.message || '❌ Artículo no válido', 'error');
        }
        return isValid;
      } else {
        setArticleValidated(false);
        showNotification(response.statusMsg || 'Error al validar artículo', 'error');
        return false;
      }
    } catch (error) {
      console.error('❌ Error en validateArticle:', error);
      setArticleValidated(false);
      showNotification('Error de conexión al validar artículo', 'error');
      return false;
    } finally {
      setValidatingArticle(false);
    }
  }, [selectedItem, pickingId, showNotification]);

  // Función para guardar el item piqueado
  const savePickedItem = useCallback(async () => {
    if (!selectedItem || !locationValidated || scannedQuantity <= 0) {
      showNotification('❌ No se puede guardar: faltan datos requeridos', 'error');
      return false;
    }

    try {
      const requestData = {
        code: selectedItem.codigo,
        prefix: pickingId ? pickingId.split('-')[0] : undefined,
        number: pickingId ? pickingId.split('-')[1] : undefined,
        pickedQuantity: scannedQuantity,
        observation: itemObservation.trim() || undefined
      };


      const response = await API.picking.savePickedItem(requestData);

      if (response.status === 'OK') {
        const isComplete = response.data?.isComplete || false;
        
        if (isComplete) {
          showNotification('✅ Item completado exitosamente', 'success');
        } else {
          showNotification('✅ Item guardado pero incompleto.', 'success');
        }
        
        // Cerrar modal y recargar items
        handleCloseModal();
        await loadPickingItems(); // Recargar la lista de items
        
        return true;
      } else {
        showNotification(response.statusMsg || '❌ Error al guardar el item', 'error');
        return false;
      }
    } catch (error) {
      console.error('❌ Error en savePickedItem:', error);
      showNotification('❌ Error de conexión al guardar el item', 'error');
      return false;
    }
  }, [selectedItem, locationValidated, scannedQuantity, scannedLocation, itemObservation, pickingId, showNotification, handleCloseModal]);



  // Función para manejar el toggle del escáner
  const handleScannerToggle = useCallback((mode?: 'location' | 'article') => {
    setShowScanner(!showScanner);
    if (!showScanner) {
      // Al abrir el escáner, resetear estados y configurar modo
      setIsScanning(false);
      setLastScannedValue('');
      setScannerError('');
      setScannerMode(mode || null);
    } else {
      // Al cerrar el escáner, limpiar modo
      setScannerMode(null);
    }
  }, [showScanner]);

  // Función para manejar el toggle del escáner de ubicación de armado
  const handleAssemblyScannerToggle = (mode: 'barcode' | 'qr') => {
    setShowAssemblyScanner(!showAssemblyScanner);
    if (!showAssemblyScanner) {
      // Al abrir el escáner, resetear estados y configurar modo
      setIsAssemblyScanning(false);
      setAssemblyScannerError('');
      setAssemblyScannerMode(mode);
    } else {
      // Al cerrar el escáner, limpiar modo
      setAssemblyScannerMode(null);
    }
  };

  // Función auxiliar para obtener el estado del item (usada en ordenamiento y otros lugares)
  const getEstadoItem = (item: OrderItem) => {
    // Usar el pickingStatus si está disponible, sino calcular basándose en cantidadPicked
    if (item.pickingStatus && item.pickingStatus !== 'N/A') {
      return item.pickingStatus;
    }

    // Fallback: calcular estado basándose en cantidadPicked usando la misma lógica
    return calcularEstadoItem(item.cantidadPicked, item.cantidad);
  };


  // Función para ordenar items
  const getSortedItems = () => {
    if (!items || items.length === 0) return [];

    return [...items].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      // Obtener valores para comparar según el campo de ordenamiento
      switch (sortField) {
        case 'ubicacion':
          aValue = a.ubicacion?.toLowerCase() || '';
          bValue = b.ubicacion?.toLowerCase() || '';
          break;
        case 'codigo':
          aValue = a.codigo?.toLowerCase() || '';
          bValue = b.codigo?.toLowerCase() || '';
          break;
        case 'cantidad':
          aValue = a.cantidad || 0;
          bValue = b.cantidad || 0;
          break;
        case 'estado':
          aValue = getEstadoItem(a)?.toLowerCase() || '';
          bValue = getEstadoItem(b)?.toLowerCase() || '';
          break;
        case 'deposito':
          aValue = a.deposito?.toLowerCase() || '';
          bValue = b.deposito?.toLowerCase() || '';
          break;
        case 'marca':
          aValue = (a.marca || 'N/A')?.toLowerCase() || '';
          bValue = (b.marca || 'N/A')?.toLowerCase() || '';
          break;
        default:
          aValue = a.ubicacion?.toLowerCase() || '';
          bValue = b.ubicacion?.toLowerCase() || '';
      }

      // Comparar valores
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  };

  // Función para cambiar el campo de ordenamiento
  const handleSortChange = (field: typeof sortField) => {
    if (sortField === field) {
      // Si es el mismo campo, cambiar dirección
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Si es un campo nuevo, establecer dirección ascendente por defecto
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Función para obtener el ícono de ordenamiento
  const getSortIcon = (field: typeof sortField) => {
    if (sortField !== field) return 'chevron-down';

    return sortDirection === 'asc' ? 'chevron-up' : 'chevron-down';
  };

  // Componente de controles de ordenamiento
  const SortControls = () => (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
        Ordenar por:
      </span>

      {[
        { field: 'ubicacion' as const, label: 'Ubicación', icon: 'search' as const },
        { field: 'codigo' as const, label: 'Código', icon: 'settings' as const },
        { field: 'cantidad' as const, label: 'Cantidad', icon: 'check' as const },
        { field: 'estado' as const, label: 'Estado', icon: 'check' as const },
        { field: 'deposito' as const, label: 'Depósito', icon: 'settings' as const },
        { field: 'marca' as const, label: 'Marca', icon: 'check' as const }
      ].map(({ field, label, icon }) => (
        <MTSButton
          key={field}
          variant={sortField === field ? 'primary' : 'outline'}
          size="small"
          onClick={() => handleSortChange(field)}
          className="flex items-center gap-2 text-xs"
        >
          <MTSIcon name={icon} size="small" />
          {label}
          <MTSIcon name={getSortIcon(field)} size="small" />
        </MTSButton>
      ))}
        </div>
    );

  // No necesitamos el loader general, las tarjetas de loader se muestran automáticamente
  // cuando showItemLoaders es true

  return (
    <AppLayout
      title="Picking"
      subtitle="Gestión de pedidos y artículos"
    >
      <div className="space-y-6">
        {/* Header del Picking - REESTILIZADO */}
        <MTSCard variant="elevated" padding="none">
          <MTSCardContent>
            <div className="p-4 sm:p-5 space-y-4">
              {/* LÍNEA 1: Picking ID + Estado */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1 
                  className="text-xl sm:text-2xl font-bold tracking-tight"
                  style={{ color: theme.palette.text.primary }}
                >
                  {pickingId ? `Picking ID: ${pickingId}` : 'Todos los Pickings'}
                </h1>
                <MTSBadge 
                  variant="primary"
                  className="self-start sm:self-center"
                >
                  {orderInfo?.estado || (loading ? 'Cargando...' : 'Sin estado')}
                </MTSBadge>
              </div>

              {/* LÍNEA 2: Clientes asociados */}
              {orderInfo?.cliente && (
                <div className="space-y-2">
                  <span 
                    className="text-xs font-medium uppercase tracking-wide"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    Clientes asociados
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {/* Badge chip por cliente */}
                    <div
                      className="chip-metadata flex items-center gap-2 px-3 py-2 rounded-full text-sm border"
                      style={{
                        backgroundColor: '#f9fafb',
                        borderColor: '#e5e7eb',
                        color: theme.palette.text.primary
                      }}
                      title={`Cliente: ${orderInfo.cliente}`}
                      aria-label={`Cliente: ${orderInfo.cliente}`}
                    >
                      <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
                      <div className="flex items-center gap-2">
                        <span className="font-semibold whitespace-nowrap max-w-[200px] truncate">
                          {orderInfo.cliente}
                        </span>
                        {orderInfo.fecha && (
                          <>
                            <span className="text-gray-400">•</span>
                            <span className="text-xs whitespace-nowrap" style={{ color: theme.palette.text.secondary }}>
                              {orderInfo.fecha}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* LÍNEA 3: Progreso del pedido */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center text-sm">
                  <span 
                    className="font-medium"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    Progreso del pedido
                  </span>
                  <span 
                    className="font-bold tabular-nums"
                    style={{ color: theme.palette.text.primary }}
                  >
                    {loading ? 'Cargando...' : (items.length > 0 && orderInfo?.cantidadTotalSolicitada
                      ? Math.round((orderInfo.itemsCompletados / orderInfo.cantidadTotalSolicitada) * 100)
                      : 0) + '%'}
                  </span>
                </div>
                <div
                  className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={loading ? 0 : (items.length > 0 && orderInfo?.cantidadTotalSolicitada
                    ? Math.round((orderInfo.itemsCompletados / orderInfo.cantidadTotalSolicitada) * 100)
                    : 0)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progreso del pedido: ${loading ? 0 : (items.length > 0 && orderInfo?.cantidadTotalSolicitada
                    ? Math.round((orderInfo.itemsCompletados / orderInfo.cantidadTotalSolicitada) * 100)
                    : 0)}%`}
                  title={loading
                    ? 'Cargando datos del picking...'
                    : items.length > 0
                      ? `${items.reduce((total, item) => total + item.cantidadPicked, 0)} unidades piqueadas de ${items.reduce((total, item) => total + item.cantidad, 0)} requeridas`
                      : 'No hay items disponibles'
                  }
                >
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: loading ? '0%' : `${items.length > 0 && orderInfo?.cantidadTotalSolicitada
                        ? Math.round((orderInfo.itemsCompletados / orderInfo.cantidadTotalSolicitada) * 100)
                        : 0}%`,
                      backgroundColor: loading ? theme.palette.background.paper : theme.palette.primary.main
                    }}
                  />
                </div>
              </div>

              {/* Ubicación del Picking (si existe) */}
              {orderInfo?.location && (
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                      Ubicación del Picking
                    </span>
                    <span 
                      className="text-sm font-bold px-2 py-1 rounded"
                      style={{ 
                        color: theme.palette.primary.main,
                        backgroundColor: `${theme.palette.primary.main}15`
                      }}
                    >
                      {orderInfo.location}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </MTSCardContent>
        </MTSCard>

        {/* Lista de items */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
              {pickingId ? 'Items del Picking' : 'Pickings Disponibles'}
            </h2>
            <MTSBadge variant="primary">
              {loading ? 'Cargando...' : `${items.length} ${pickingId ? 'items' : 'pickings'}`}
            </MTSBadge>
          </div>

          {/* Controles de ordenamiento */}
          {!loading && items.length > 0 && (
            <div className="space-y-3">
              <SortControls />
              <div className="text-xs" style={{ color: theme.palette.text.secondary }}>
                Ordenando por: <strong>{sortField}</strong> ({sortDirection === 'asc' ? 'ascendente' : 'descendente'})
              </div>
            </div>
          )}

          {(showItemLoaders || loading) ? (
            // Mostrar 3 loaders mientras se cargan los datos
            Array.from({ length: 3 }).map((_, index) => (
              <ItemCardLoader key={`loader-${index}`} />
            ))
          ) : items.length > 0 ? (
                         // Mostrar items reales ordenados cuando estén cargados
             getSortedItems().map((item) => (
               <ItemCard key={item.id} item={item} onClick={handleItemClick} />
             ))
          ) : (
            // Mostrar mensaje cuando no hay items
            <MTSCard variant="elevated" padding="medium">
              <MTSCardContent>
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📦</div>
                  <h3 className="text-lg font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                    No hay items disponibles
                  </h3>
                  <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                    {pickingId
                      ? 'Este picking no tiene items asociados o no se pudieron cargar los datos.'
                      : 'No hay pickings disponibles para mostrar.'
                    }
                  </p>
                </div>
              </MTSCardContent>
            </MTSCard>
          )}
        </div>
      </div>

      {/* Controles del final de página */}
      <div className="mt-8 space-y-4">
        {/* Banner de faltante */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <MTSIcon name="warning" size="medium" className="text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-orange-800">
                  Generar mensaje de faltante para WhatsApp
                </p>
              </div>
            </div>
            <MTSButton
              variant="outline"
              size="small"
              onClick={handleCopyMessage}
            >
              Copiar Mensaje
            </MTSButton>
          </div>
        </div>

        {/* Ubicación de armado con scanners */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ubicación de Armado
          </label>
          <div className="flex items-center space-x-3">
            <MTSInput
              value={assemblyLocation}
              onChange={(e) => setAssemblyLocation(e.target.value)}
              placeholder="Escanee o ingrese ubicación de armado"
              size="small"
              fullWidth
            />
            <MTSButton
              variant="outline"
              size="small"
              onClick={() => handleAssemblyScannerToggle('barcode')}
              className="px-3"
            >
              <MTSIcon name="barcode" size="small" />
            </MTSButton>
            <MTSButton
              variant="outline"
              size="small"
              onClick={() => handleAssemblyScannerToggle('qr')}
              className="px-3"
            >
              <MTSIcon name="qr-code-scan" size="small" />
            </MTSButton>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col items-end space-y-3">
          <MTSButton
            variant="primary"
            size="large"
            onClick={() => setShowConfirmFinish(true)}
          >
            Finalizar
          </MTSButton>
          <MTSButton
            variant="secondary"
            size="small"
            onClick={() => setShowConfirmCancel(true)}
          >
            Cancelar Pickeo
          </MTSButton>
        </div>
      </div>

      {/* Modal de detalles */}
      {showModal && (
        <ItemModal 
          selectedItem={selectedItem}
          scannedLocation={scannedLocation}
          setScannedLocation={setScannedLocation}
          scannedQuantity={scannedQuantity}
          setScannedQuantity={setScannedQuantity}
          itemObservation={itemObservation}
          setItemObservation={setItemObservation}
          locationValidated={locationValidated}
          articleValidated={articleValidated}
          validatingLocation={validatingLocation}
          validatingArticle={validatingArticle}
          theme={theme}
          showScanner={showScanner}
          scannerMode={scannerMode}
          isScanning={isScanning}
          lastScannedValue={lastScannedValue}
          scannerError={scannerError}
          pickingId={pickingId}
          permitirPickearMasQueIndicada={permitirPickearMasQueIndicada}
          handleScannerToggle={handleScannerToggle}
          handleCloseModal={handleCloseModal}
          validateLocation={validateLocation}
          validateArticle={validateArticle}
          savePickedItem={savePickedItem}
          setIsScanning={setIsScanning}
          setLastScannedValue={setLastScannedValue}
          setScannerError={setScannerError}
          setShowScanner={setShowScanner}
          setScannerMode={setScannerMode}
          showNotification={showNotification}
        />
      )}

      {/* Componente de escáner reutilizable */}
      <MTSScanner
        isOpen={showScanner}
        onClose={() => {
          setShowScanner(false);
          setScannerMode(null);
          setScannerError('');
        }}
        onScan={(scannedText) => {
          setLastScannedValue(scannedText);
          setShowScanner(false);
          setScannerMode(null);
          setScannerError('');
          
          // Manejar según el modo del escáner
          if (scannerMode === 'location') {
            setScannedLocation(scannedText);
            // Ejecutar validación de ubicación
            validateLocation(scannedText);
          } else if (scannerMode === 'article') {
            // Ejecutar validación de artículo
            validateArticle(scannedText);
          }
        }}
        mode="barcode"
        message={scannerMode === 'location' ? 'Escaneando Ubicación' : 'Escaneando Artículo'}
      />

      {/* Modal de escáner para ubicación de armado */}
      {showAssemblyScanner && (
        <div className="fixed inset-0 z-50 bg-black">
          {/* Botón de cerrar en la esquina superior izquierda */}
          <button
            onClick={() => handleAssemblyScannerToggle('barcode')}
            className="absolute top-4 left-4 z-10 w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition-colors duration-200 shadow-lg"
            aria-label="Cerrar escáner"
          >
            <MTSIcon name="close" size="medium" />
          </button>

          {/* Indicador de estado en la esquina superior derecha */}
          <div className="absolute top-4 right-4 z-10 bg-black/70 text-white px-3 py-2 rounded-lg flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              isAssemblyScanning ? 'bg-green-500' : 'bg-yellow-500'
            }`}></div>
            <span className="text-sm">
              {isAssemblyScanning ? 'Escaneando...' : 'No escaneado'}
            </span>
          </div>

          {/* Instrucciones en la parte inferior */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 bg-black/70 text-white px-4 py-2 rounded-lg text-center">
            <p className="text-sm font-medium">
              {assemblyScannerMode === 'barcode' 
                ? '📊 Escaneando CÓDIGO DE BARRAS - Apunta el código hacia la mira'
                : '📱 Escaneando QR - Apunta el código QR hacia la mira'
              }
            </p>
            <p className="text-xs mt-1 text-gray-300">
              Ubicación de Armado
            </p>
            {assemblyScannerError && (
              <p className="text-xs mt-1 text-red-300">
                ❌ {assemblyScannerError}
              </p>
            )}
          </div>

          {/* Overlay oscuro con área de escaneo transparente */}
          <div className="absolute inset-0 bg-black/50 z-5"></div>
          
          {/* Mira/Crosshair en el centro */}
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <div className="relative">
              {/* Área de escaneo transparente */}
              <div className="w-80 h-60 bg-transparent relative">
                {/* Esquinas de la mira */}
                <div className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
                <div className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
                <div className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
                <div className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-white rounded-br-lg"></div>
                
                {/* Punto central con animación */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full animate-pulse shadow-lg"></div>
              </div>
              
              {/* Texto de instrucción en la mira */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-white text-center">
                <p className="text-sm font-medium">Apunta aquí</p>
              </div>
            </div>
          </div>

          {/* Cámara de fondo */}
          <div className="absolute inset-0">
            <BarcodeScanner
              width="100%"
              height="100%"
              onUpdate={(err: any, result: any) => {
                if (result) {
                  const scannedText = result.text;
                  
                  
                  // Actualizar estados
                  setIsAssemblyScanning(true);
                  setAssemblyScannerError('');
                  
                  // Colocar el valor en el input de ubicación de armado
                  setAssemblyLocation(scannedText);
                  
                  // Mostrar notificación de éxito
                  showNotification(`✅ Ubicación de armado escaneada: ${scannedText}`, 'success');
                  
                  // Cerrar el escáner
                  setShowAssemblyScanner(false);
                  setAssemblyScannerMode(null);
                  
                } else if (err) {
                  if (err.message && !err.message.includes('No MultiFormat Readers')) {
                    setAssemblyScannerError(`Error: ${err.message}`);
                  }
                } else {
                  // No hay resultado ni error - cámara activa pero no detectando
                  setIsAssemblyScanning(false);
                }
              }}
              delay={500}
              facingMode="environment"
            />
          </div>
        </div>
      )}

      {/* Modal de confirmación - Finalizar */}
      {showConfirmFinish && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <MTSIcon name="check" size="medium" className="text-green-600 mr-3" />
              <h3 className="text-lg font-semibold">Confirmar Finalización</h3>
            </div>
            
            <p className="text-gray-700 mb-6">
              ¿Está seguro que desea finalizar este picking? Esta acción no se puede deshacer.
            </p>
            
            <div className="flex justify-end space-x-3">
              <MTSButton
                variant="outline"
                size="small"
                onClick={() => setShowConfirmFinish(false)}
              >
                Cancelar
              </MTSButton>
              <MTSButton
                variant="primary"
                size="small"
                onClick={handleConfirmFinish}
              >
                Finalizar
              </MTSButton>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación - Cancelar */}
      {showConfirmCancel && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <MTSIcon name="warning" size="medium" className="text-orange-600 mr-3" />
              <h3 className="text-lg font-semibold">Confirmar Cancelación</h3>
            </div>
            
            <p className="text-gray-700 mb-6">
              ¿Está seguro que desea cancelar este picking? Se perderá todo el progreso realizado.
            </p>
            
            <div className="flex justify-end space-x-3">
              <MTSButton
                variant="outline"
                size="small"
                onClick={() => setShowConfirmCancel(false)}
              >
                No Cancelar
              </MTSButton>
              <MTSButton
                variant="secondary"
                size="small"
                onClick={handleConfirmCancel}
              >
                Sí, Cancelar
              </MTSButton>
            </div>
          </div>
        </div>
      )}

      {/* Notificaciones */}
      <NotificationComponent />
    </AppLayout>
  );
}

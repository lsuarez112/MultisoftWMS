import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSCardContent,
  MTSButton,
  MTSBadge,
  AppLayout,
  MTSIcon
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { PackingDocument, PackingItem } from '../api/packing.api';
import { PackingItemModal } from '../components';

export default function PackingDocumentPage() {
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showNotification, NotificationComponent } = useNotification();

  // Estados
  const [document, setDocument] = useState<PackingDocument | null>(null);
  const [items, setItems] = useState<PackingItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados del modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PackingItem | null>(null);

  // Estados para observaciones globales
  const [globalObservation, setGlobalObservation] = useState<string>('');

  // Estados para modales de confirmación
  const [showModifyQuantityModal, setShowModifyQuantityModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Obtener parámetros de la URL
  const documentId = searchParams.get('recno') || searchParams.get('id');

  // Cargar datos del documento cuando el componente se monta
  useEffect(() => {
    if (documentId) {
      loadPackingDocument();
    } else {
      showNotification('ID del documento no encontrado', 'error');
      navigate('/packingPage');
    }
  }, [documentId]);

  // Función para cargar datos del documento de packing
  const loadPackingDocument = async () => {
    if (!documentId) return;

    setLoading(true);
    try {
      const response = await API.packing.getPackingData(documentId);

      if (response.data && response.data.documents && response.data.documents.length > 0) {
        const doc = response.data.documents[0]; // Solo debe haber un documento
        setDocument(doc);
        setItems(doc.items);

        // Cargar la observación del primer item (es la misma para todos)
        if (doc.items && doc.items.length > 0) {
          const firstItem = doc.items[0];
          setGlobalObservation(firstItem.packingObs || '');
        }
      } else {
        showNotification('Documento no encontrado', 'error');
        navigate('/packingPage');
      }
    } catch (error) {
      console.error('Error cargando documento de packing:', error);
      showNotification('Error cargando el documento', 'error');
      navigate('/packingPage');
    } finally {
      setLoading(false);
    }
  };

  // Ordenar items por renglon y eliminar duplicados
  const sortedItems = [...items]
    .filter((item, index, self) =>
      // Eliminar duplicados por id + renglon
      index === self.findIndex(t => t.id === item.id && t.renglon === item.renglon)
    )
    .sort((a, b) => parseInt(a.renglon || '0') - parseInt(b.renglon || '0'));

  // Función para abrir el modal de armado
  const handleOpenModal = (item: PackingItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  // Función para cerrar el modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  // Función para guardar el armado
  const handleSaveAssembly = async (assembledQuantity: number) => {
    if (selectedItem && document) {
      try {
        const payload = {
          recno: document.id,
          renglon: selectedItem.renglon,
          code: selectedItem.code,
          quantity: assembledQuantity
        };

        const response = await API.packing.savePackingItem(payload);

        if (response.status === 'OK' || response.status === 'SUCCESS') {
          showNotification(
            `Item ${selectedItem.code} armado: ${assembledQuantity} unidades`,
            'success'
          );

          // Recargar datos del documento para actualizar el item
          await loadPackingDocument();
        } else {
          showNotification(response.statusMsg || 'Error al guardar el item', 'error');
        }
      } catch (error) {
        console.error('Error al guardar armado:', error);
        showNotification('Error de conexión al guardar el item', 'error');
      }
    }
  };

  // Función para ejecutar acción de packing
  const executePackingAction = async (mode: 'MODQUANTITY' | 'FINISH' | 'PROCESS' | 'CANCEL') => {
    if (!document) return;

    try {
      const payload = {
        recno: document.id,
        mode: mode
      };

      const response = await API.packing.closePacking(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          `Acción ${mode} ejecutada exitosamente`,
          'success'
        );

        // Lógica de redirección según el tipo de acción
        if (mode === 'CANCEL') {
          // Si se cancela, recargar la página actual con el mismo recno
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        } else {
          // Para MODQUANTITY, FINISH y PROCESS, redirigir a la página de packing
          setTimeout(() => {
            navigate('/packingPage');
          }, 1500);
        }
      } else {
        showNotification(
          response.statusMsg || `Error al ejecutar acción ${mode}`,
          'error'
        );
      }
    } catch (error) {
      console.error(`❌ Error ejecutando acción ${mode}:`, error);
      showNotification(
        `Error de conexión al ejecutar acción ${mode}`,
        'error'
      );
    }
  };

  // Handlers para cada acción
  const handleModifyQuantity = async () => {
    await executePackingAction('MODQUANTITY');
    setShowModifyQuantityModal(false);
  };

  const handleFinish = async () => {
    await executePackingAction('FINISH');
    setShowFinishModal(false);
  };

  const handleProcess = async () => {
    await executePackingAction('PROCESS');
    setShowProcessModal(false);
  };

  const handleCancel = async () => {
    await executePackingAction('CANCEL');
    setShowCancelModal(false);
  };

  // Función para manejar el cambio de observación
  const handleObservationChange = async (newObservation: string) => {
    setGlobalObservation(newObservation);

    if (document) {
      try {
        const payload = {
          recno: document.id,
          observation: newObservation
        };

        const response = await API.packing.savePackingObservation(payload);

        if (response.status === 'OK' || response.status === 'SUCCESS') {
          showNotification('Observación guardada exitosamente', 'success');
        } else {
          showNotification(response.statusMsg || 'Error al guardar la observación', 'error');
        }
      } catch (error) {
        console.error('❌ Error guardando observación:', error);
        showNotification('Error de conexión al guardar la observación', 'error');
      }
    }
  };

  return (
    <AppLayout
      title="Documento de Packing"
      subtitle={document ? `${document.letter}-${document.prefix.padStart(4, '0')}-${document.number}` : 'Cargando...'}
    >
      <div className="space-y-6">
        {/* Header del Documento - REESTILIZADO */}
        {document && (
          <MTSCard variant="elevated" padding="none">
            <div className="p-4 sm:p-5 space-y-2">
              {/* LÍNEA 1: Documento ID + Estado */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1
                  className="text-xl sm:text-2xl font-bold tracking-tight"
                  style={{ color: theme.palette.text.primary }}
                >
                  {`${document.letter}-${document.prefix.padStart(4, '0')}-${document.number}`}
                </h1>
                <MTSBadge
                  variant="primary"
                  className="self-start sm:self-center"
                >
                  {document.status}
                </MTSBadge>
              </div>

              {/* LÍNEA 2: Cliente */}
              <div className="flex flex-wrap gap-2">
                <div
                  className="chip-metadata flex items-center gap-2 px-3 py-2 rounded-full text-sm border"
                  style={{
                    backgroundColor: '#f9fafb',
                    borderColor: '#e5e7eb',
                    color: theme.palette.text.primary
                  }}
                  title={`Cliente: ${document.client.description}`}
                  aria-label={`Cliente: ${document.client.description}`}
                >
                  <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
                  <div className="flex items-center gap-2">
                    <span className="font-semibold whitespace-nowrap">
                      {document.client.id}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-xs truncate max-w-[200px]" style={{ color: theme.palette.text.secondary }}>
                      {document.client.description}
                    </span>
                  </div>
                </div>
              </div>

              {/* LÍNEA 3: Metadata en chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {/* Chip: Zona */}
                {document.zone && (
                  <div
                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                    style={{
                      backgroundColor: '#f9fafb',
                      borderColor: '#e5e7eb',
                      color: theme.palette.text.primary
                    }}
                    title={`Zona: ${document.zone}`}
                    aria-label={`Zona: ${document.zone}`}
                  >
                    <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                    <span className="font-medium whitespace-nowrap truncate">
                      {document.zone}
                    </span>
                  </div>
                )}

                {/* Chip: Sucursal */}
                {document.branch && (
                  <div
                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                    style={{
                      backgroundColor: '#f9fafb',
                      borderColor: '#e5e7eb',
                      color: theme.palette.text.primary
                    }}
                    title={`Sucursal: ${document.branch}`}
                    aria-label={`Sucursal: ${document.branch}`}
                  >
                    <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
                    <span className="font-medium whitespace-nowrap truncate">
                      {document.branch}
                    </span>
                  </div>
                )}

                {/* Chip: Centro de Costo */}
                {document.costCenter && (
                  <div
                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                    style={{
                      backgroundColor: '#f9fafb',
                      borderColor: '#e5e7eb',
                      color: theme.palette.text.primary
                    }}
                    title={`Centro de Costo: ${document.costCenter.id} - ${document.costCenter.description}`}
                    aria-label={`Centro de costo: ${document.costCenter.id}`}
                  >
                    <MTSIcon name="info" size="small" variant="solid" aria-hidden="true" />
                    <span className="font-medium whitespace-nowrap truncate">
                      C.C: {document.costCenter.id}
                    </span>
                  </div>
                )}
              </div>

              {/* Observaciones (si existen) */}
              {document.observations && (
                <div className="pt-3 border-t border-gray-200">
                  <span
                    className="text-xs font-medium uppercase tracking-wide"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    Observaciones del Documento
                  </span>
                  <p className="text-sm mt-2" style={{ color: theme.palette.text.primary }}>
                    {document.observations}
                  </p>
                </div>
              )}
            </div>
          </MTSCard>
        )}

        {/* Lista de items */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, index) => (
              <MTSCard key={index} className="animate-pulse">
                <MTSCardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-2 bg-gray-200 rounded mb-2"></div>
                  <div className="h-2 bg-gray-200 rounded"></div>
                </MTSCardContent>
              </MTSCard>
            ))}
          </div>
        ) : sortedItems.length === 0 ? (
          <MTSCard>
            <MTSCardContent className="p-8 text-center">
              <MTSIcon name="archive-box" className="text-6xl text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay items
              </h3>
              <p className="text-gray-600">
                Este documento no tiene items para mostrar
              </p>
            </MTSCardContent>
          </MTSCard>
        ) : (
          <div className="flex flex-col gap-4">
            {sortedItems.map((item) => (
              <MTSCard
                key={`${item.id}-${item.renglon}`}
                variant="elevated"
                padding="none"
                className="hover:shadow-lg transition-shadow"
              >
                <div className="p-3 sm:p-4 flex flex-col gap-3">
                  {/* BLOQUE 1: Header + Código + Descripción + Estado */}
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                        <h3 className="text-base font-semibold" style={{ color: theme.palette.text.primary }}>
                          {item.code}
                        </h3>
                        {item.alternativeCode && (
                          <span className="text-xs" style={{ color: theme.palette.text.secondary }}>
                            ({item.alternativeCode})
                          </span>
                        )}
                      </div>
                      <p className="text-sm line-clamp-2" style={{ color: theme.palette.text.secondary }} title={item.description}>
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {/* Badge de cantidad */}
                      <MTSBadge
                        variant={
                          item.packed >= item.quantity ? 'success' :
                            item.packed > 0 ? 'warning' : 'secondary'
                        }
                        size="small"
                      >
                        {item.packed}/{item.quantityReq}
                      </MTSBadge>
                    </div>
                  </div>

                  {/* BLOQUE 2: Metadata en chips + Botón Armar */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex gap-2 flex-wrap flex-1">
                      {/* Chip: Ubicación */}
                      <div
                        className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                        style={{
                          backgroundColor: '#f9fafb',
                          borderColor: '#e5e7eb',
                          color: theme.palette.text.primary
                        }}
                        title={`Ubicación: ${item.location}`}
                        aria-label={`Ubicación: ${item.location}`}
                      >
                        <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap truncate">
                          {item.location}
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
                        title={`Depósito: ${item.deposit}`}
                        aria-label={`Depósito: ${item.deposit}`}
                      >
                        <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap">
                          {item.deposit}
                        </span>
                      </div>
                    </div>

                    {/* Botón Armar */}
                    <MTSButton
                      variant="secondary"
                      size="small"
                      onClick={() => handleOpenModal(item)}
                      className="flex-shrink-0"
                    >
                      <MTSIcon name="packing" size="small" className="mr-1" />
                      Armar
                    </MTSButton>
                  </div>
                </div>
              </MTSCard>
            ))}
          </div>
        )}

        {/* Observaciones Globales */}
        {!loading && sortedItems.length > 0 && (
          <MTSCard>
            <MTSCardContent className="p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observaciones del Documento
              </label>
              <textarea
                value={globalObservation}
                onChange={(e) => setGlobalObservation(e.target.value)}
                onBlur={(e) => handleObservationChange(e.target.value)}
                placeholder="Agregar observaciones generales del documento..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none"
              />
            </MTSCardContent>
          </MTSCard>
        )}

        {/* Botones de Acción */}
        {!loading && sortedItems.length > 0 && (
          <div className="flex flex-col md:flex-row md:flex-wrap gap-3 md:justify-center">
            <MTSButton
              variant="outline"
              size="large"
              className="w-full md:w-auto block md:inline-flex"
              onClick={() => setShowModifyQuantityModal(true)}
            >
              Modificar Cantidad
            </MTSButton>

            <MTSButton
              variant="primary"
              size="large"
              className="w-full md:w-auto block md:inline-flex"
              onClick={() => setShowFinishModal(true)}
            >
              Finalizar
            </MTSButton>

            <MTSButton
              variant="secondary"
              size="large"
              className="w-full md:w-auto block md:inline-flex"
              onClick={() => setShowProcessModal(true)}
            >
              Procesar
            </MTSButton>

            <MTSButton
              variant="outline"
              size="large"
              className="w-full md:w-auto block md:inline-flex"
              onClick={() => setShowCancelModal(true)}
            >
              Cancelar
            </MTSButton>
          </div>
        )}

        <NotificationComponent />

        {/* Modal de Armado */}
        {selectedItem && (
          <PackingItemModal
            item={selectedItem}
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            onSave={handleSaveAssembly}
          />
        )}

        {/* Modal de Confirmación - Modificar Cantidad */}
        {showModifyQuantityModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center mb-4">
                <MTSIcon name="settings" size="medium" className="text-blue-600 mr-3" />
                <h3 className="text-lg font-semibold">Confirmar Modificar Cantidad</h3>
              </div>

              <p className="text-gray-700 mb-6">
                Aca colocar mensaje de confirmacion para modificar cantidad.
              </p>

              <div className="flex justify-end space-x-3">
                <MTSButton
                  variant="secondary"
                  size="small"
                  onClick={() => setShowModifyQuantityModal(false)}
                >
                  Cancelar
                </MTSButton>
                <MTSButton
                  variant="primary"
                  size="small"
                  onClick={handleModifyQuantity}
                >
                  Aceptar
                </MTSButton>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Confirmación - Finalizar */}
        {showFinishModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center mb-4">
                <MTSIcon name="check" size="medium" className="text-green-600 mr-3" />
                <h3 className="text-lg font-semibold">Confirmar Finalización</h3>
              </div>

              <p className="text-gray-700 mb-6">
                Aca colocar mensaje de confirmacion para finalizar.
              </p>

              <div className="flex justify-end space-x-3">
                <MTSButton
                  variant="secondary"
                  size="small"
                  onClick={() => setShowFinishModal(false)}
                >
                  Cancelar
                </MTSButton>
                <MTSButton
                  variant="primary"
                  size="small"
                  onClick={handleFinish}
                >
                  Aceptar
                </MTSButton>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Confirmación - Procesar */}
        {showProcessModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center mb-4">
                <MTSIcon name="check" size="medium" className="text-blue-600 mr-3" />
                <h3 className="text-lg font-semibold">Confirmar Procesamiento</h3>
              </div>

              <p className="text-gray-700 mb-6">
                Aca colocar mensaje de confirmacion para procesar.
              </p>

              <div className="flex justify-end space-x-3">
                <MTSButton
                  variant="secondary"
                  size="small"
                  onClick={() => setShowProcessModal(false)}
                >
                  Cancelar
                </MTSButton>
                <MTSButton
                  variant="primary"
                  size="small"
                  onClick={handleProcess}
                >
                  Aceptar
                </MTSButton>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Confirmación - Cancelar */}
        {showCancelModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center mb-4">
                <MTSIcon name="warning" size="medium" className="text-red-600 mr-3" />
                <h3 className="text-lg font-semibold">Confirmar Cancelación</h3>
              </div>

              <p className="text-gray-700 mb-6">
                Aca colocar mensaje de confirmacion para cancelar.
              </p>

              <div className="flex justify-end space-x-3">
                <MTSButton
                  variant="secondary"
                  size="small"
                  onClick={() => setShowCancelModal(false)}
                >
                  Cancelar
                </MTSButton>
                <MTSButton
                  variant="danger"
                  size="small"
                  onClick={handleCancel}
                >
                  Confirmar Cancelación
                </MTSButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

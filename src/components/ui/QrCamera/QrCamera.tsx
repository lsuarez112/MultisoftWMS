import React, { useEffect, useRef } from 'react';
import { BrowserMultiFormatReader, NotFoundException, DecodeHintType, BarcodeFormat } from '@zxing/library';

interface QrCameraProps {
  /** Estado de apertura del escáner */
  isOpen: boolean;
  /** Callback al cerrar el escáner */
  onClose: () => void;
  /** Callback cuando se detecta un código */
  onScan: (scannedText: string) => void;
  /** Mensaje personalizado a mostrar (opcional) */
  message?: string;
}

/**
 * Componente QrCamera - Escáner universal de códigos QR y barras usando ZXing
 * 
 * Características:
 * - Pantalla completa adaptable a mobile/desktop
 * - Mira (retícula) minimalista centrada en gris suave
 * - Botón cerrar (X) minimalista arriba a la derecha
 * - Badge informativo con mensaje personalizable
 * - Detección automática de cámara trasera en móviles
 * - Soporte COMPLETO para:
 *   • Códigos QR (QR_CODE)
 *   • Códigos de barras EAN-13, EAN-8 (productos)
 *   • Códigos de barras UPC-A, UPC-E (productos USA)
 *   • Code 128, Code 39, Code 93 (logística)
 *   • ITF (Interleaved 2 of 5)
 *   • Codabar
 *   • Y más formatos estándar
 */
export const QrCamera: React.FC<QrCameraProps> = ({
  isOpen,
  onClose,
  onScan,
  message = 'Escaneando QR o Código de Barras'
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    if (!isOpen) {
      // Limpiar recursos cuando el escáner se cierre
      if (codeReaderRef.current) {
        console.log('🛑 [MTSScanner] Cerrando escáner y liberando recursos de cámara...');
        codeReaderRef.current.reset();
        codeReaderRef.current = null;
        console.log('✅ [MTSScanner] Escáner cerrado correctamente');
      }
      return;
    }

    // Configurar hints para optimizar la detección de múltiples formatos
    const hints = new Map();
    const formats = [
      BarcodeFormat.QR_CODE,        // Códigos QR
      BarcodeFormat.EAN_13,         // Códigos de barras EAN-13 (productos)
      BarcodeFormat.EAN_8,          // Códigos de barras EAN-8 (productos pequeños)
      BarcodeFormat.UPC_A,          // UPC-A (productos USA)
      BarcodeFormat.UPC_E,          // UPC-E (productos USA compacto)
      BarcodeFormat.CODE_128,       // Code 128 (logística, envíos)
      BarcodeFormat.CODE_39,        // Code 39 (inventario)
      BarcodeFormat.CODE_93,        // Code 93
      BarcodeFormat.ITF,            // Interleaved 2 of 5
      BarcodeFormat.CODABAR,        // Codabar
      BarcodeFormat.DATA_MATRIX,    // Data Matrix
    ];
    hints.set(DecodeHintType.POSSIBLE_FORMATS, formats);
    hints.set(DecodeHintType.TRY_HARDER, true);

    // Inicializar el lector de códigos ZXing con hints
    const codeReader = new BrowserMultiFormatReader(hints);
    codeReaderRef.current = codeReader;

    const startScanning = async () => {
      try {
        console.log('🎥 [MTSScanner] Iniciando escáner de códigos QR/Barras...');
        const videoInputDevices = await codeReader.listVideoInputDevices();
        
        console.log(`📹 [MTSScanner] Cámaras detectadas: ${videoInputDevices.length}`);
        videoInputDevices.forEach((device, index) => {
          console.log(`   ${index + 1}. ${device.label} (ID: ${device.deviceId})`);
        });
        
        if (videoInputDevices.length === 0) {
          console.error('❌ [MTSScanner] No se encontraron cámaras disponibles');
          return;
        }

        // Buscar cámara trasera en dispositivos móviles
        const backCamera = videoInputDevices.find(device => 
          device.label.toLowerCase().includes('back') || 
          device.label.toLowerCase().includes('trasera') ||
          device.label.toLowerCase().includes('rear')
        );

        const selectedDeviceId = backCamera?.deviceId || videoInputDevices[0].deviceId;
        const selectedCamera = videoInputDevices.find(d => d.deviceId === selectedDeviceId);
        console.log(`✅ [MTSScanner] Cámara seleccionada: ${selectedCamera?.label || 'Desconocida'}`);
        console.log('🔄 [MTSScanner] Iniciando escaneo continuo...');
        console.log('📊 [MTSScanner] El escáner intentará detectar códigos aproximadamente cada 100-300ms');

        let scanAttempts = 0;
        const startTime = Date.now();

        // Iniciar escaneo continuo
        await codeReader.decodeFromVideoDevice(
          selectedDeviceId,
          videoRef.current!,
          (result, error) => {
            scanAttempts++;
            const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
            
            // Log cada 10 intentos para no saturar la consola
            if (scanAttempts % 10 === 0) {
              console.log(`🔍 [MTSScanner] Intento #${scanAttempts} - Tiempo transcurrido: ${elapsed}s`);
            }
            
            if (result) {
              const scannedText = result.getText();
              const scanRate = (scanAttempts / parseFloat(elapsed)).toFixed(1);
              console.log('╔═══════════════════════════════════════════════════════════╗');
              console.log('║ ✅ [MTSScanner] CÓDIGO DETECTADO                          ║');
              console.log('╠═══════════════════════════════════════════════════════════╣');
              console.log(`║ 📝 Código: ${scannedText.padEnd(44)} ║`);
              console.log(`║ 🎯 Intento: #${scanAttempts.toString().padEnd(43)} ║`);
              console.log(`║ ⏱️  Tiempo: ${elapsed}s ${' '.repeat(44 - elapsed.length)} ║`);
              console.log(`║ 📈 Tasa de escaneo: ~${scanRate} intentos/seg ${' '.repeat(27 - scanRate.length)} ║`);
              console.log('╚═══════════════════════════════════════════════════════════╝');
              onScan(scannedText);
            }
            
            if (error && !(error instanceof NotFoundException)) {
              // Solo mostrar errores que no sean "código no encontrado"
              console.error(`❌ [MTSScanner] Error al escanear (intento #${scanAttempts}):`, error);
            }
          }
        );
        
        console.log('✅ [MTSScanner] Escáner activado y funcionando');
      } catch (error) {
        console.error('❌ [MTSScanner] Error al iniciar la cámara:', error);
      }
    };

    startScanning();

    // Cleanup al desmontar o cerrar
    return () => {
      if (codeReaderRef.current) {
        console.log('🧹 [MTSScanner] Limpiando recursos del escáner (componente desmontado)');
        codeReaderRef.current.reset();
      }
    };
  }, [isOpen, onScan]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* Botón de cerrar arriba a la derecha (minimalista) */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-20 w-10 h-10 text-white/80 hover:text-white flex items-center justify-center transition-colors duration-200"
        aria-label="Cerrar escáner"
      >
        <svg 
          className="w-8 h-8" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M6 18L18 6M6 6l12 12" 
          />
        </svg>
      </button>

      {/* Badge informativo minimalista */}
      {message && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
          <div className="bg-gray-800/60 backdrop-blur-sm rounded-full px-4 py-1.5 shadow-lg">
            <span className="text-sm font-medium text-white">
              {message}
            </span>
          </div>
        </div>
      )}

      {/* Mira (retícula) centrada minimalista - gris suave */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
        <div className="relative">
          {/* Marco de la mira - responsive y minimalista */}
          <div className="w-56 h-56 sm:w-72 sm:h-72 border border-gray-400/50 rounded-lg relative">
            {/* Esquinas minimalistas en gris suave */}
            <div className="absolute -top-0.5 -left-0.5 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-gray-400 rounded-tl-lg"></div>
            <div className="absolute -top-0.5 -right-0.5 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-r-2 border-gray-400 rounded-tr-lg"></div>
            <div className="absolute -bottom-0.5 -left-0.5 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-l-2 border-gray-400 rounded-bl-lg"></div>
            <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-gray-400 rounded-br-lg"></div>
          </div>
        </div>
      </div>

      {/* Video de la cámara - pantalla completa */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ 
          width: '100vw', 
          height: '100vh',
          objectFit: 'cover'
        }}
      />
    </div>
  );
};


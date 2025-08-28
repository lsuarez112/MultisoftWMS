import React, { useState } from 'react';
import BarcodeScanner from 'react-qr-barcode-scanner';

export default function ScannerTest() {
  const [data, setData] = useState("No se ha escaneado nada");
  const [showScanner, setShowScanner] = useState(false);

  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Prueba de Escáner</h2>
      
      <div className="mb-4">
        <button 
          onClick={() => setShowScanner(!showScanner)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          {showScanner ? 'Ocultar Cámara' : 'Mostrar Cámara'}
        </button>
      </div>

      {showScanner && (
        <div className="mb-4 border rounded-lg overflow-hidden border-gray-300">
          <div className="p-2 bg-gray-100 text-sm text-gray-600">
            📹 Cámara activa - Apunta un código QR o de barras
          </div>
          <BarcodeScanner
            width={400}
            height={300}
            onUpdate={(err, result) => {
              if (result) {
                console.log('Código escaneado:', result.getText());
                setData(result.getText());
              } else if (err) {
                console.error('Error del escáner:', err);
              }
            }}
          />
        </div>
      )}

      <div className="p-3 bg-gray-100 rounded">
        <strong>Datos escaneados:</strong> {data}
      </div>
      
      <div className="mt-4 text-xs text-gray-600">
        <p><strong>Instrucciones:</strong></p>
        <ul className="list-disc list-inside mt-1">
          <li>Esta librería requiere HTTPS para funcionar</li>
          <li>Asegúrate de permitir acceso a la cámara</li>
          <li>Prueba con códigos QR o códigos de barras</li>
        </ul>
      </div>
    </div>
  );
}

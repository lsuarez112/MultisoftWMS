import { http } from '@/lib/http';

// Tipos para la API de packing control
export interface PackingControlItem {
  id: string;
  renglon: string;
  code: string;
  description: string;
  alternativeCode?: string;
  location: string;
  deposit: string;
  quantity: number;
  packed: number; // Nueva campo: cantidad armada
  quantityReq: number;
  packingObs?: string;
}

export interface PackingControlClient {
  id: string;
  description: string;
}

export interface PackingControlCostCenter {
  id: string;
  description: string;
}

export interface PackingControlPrefix {
  letter: string;
  number: string;
}

export interface PackingControlDocument {
  id: string;
  letter: string;
  prefix: PackingControlPrefix;
  number: string;
  status: string;
  descStatus?: string;
  zone?: string;
  branch?: string;
  observations?: string;
  client: PackingControlClient;
  costCenter?: PackingControlCostCenter;
  items: PackingControlItem[];
}

export interface PackingControlDataResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    documents: PackingControlDocument[];
  };
  [k: string]: unknown;
}

// Parámetros para la consulta de datos de packing control
export interface PackingControlDataParams {
  deposit?: string;
  location?: string;
  recno?: string;
  [key: string]: string | undefined;
}

// Interfaces para cerrar control
export interface ClosePackingControlRequest {
  recno: string;
}

export interface ClosePackingControlResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  [k: string]: unknown;
}

// API del módulo de packing control
export const PackingControlAPI = {
  /**
   * Obtiene los datos de packing control disponibles
   * @param params - Parámetros opcionales de filtrado
   * @returns Promise con los datos de packing control
   */
  getPackingControlData(params?: PackingControlDataParams) {
    const queryParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value);
        }
      });
    }
    
    const queryString = queryParams.toString();
    const url = queryString ? `/packingcontrol/data?${queryString}` : '/packingcontrol/data';
    
    return http.get<PackingControlDataResponse>(url);
  },

  /**
   * Cierra el control de un documento de packing
   * @param payload - Datos para cerrar el control
   * @returns Promise con la respuesta del servidor
   */
  closePackingControl(payload: ClosePackingControlRequest) {
    return http.post<ClosePackingControlResponse>('/packingcontrol/close', payload);
  }
};

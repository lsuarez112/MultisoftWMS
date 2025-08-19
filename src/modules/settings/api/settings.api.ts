import { http } from '@/lib/http';

// Interfaces para tipos de documentos
export interface TipoDocumento {
  id: string;
  name: string;
  shortName: string;
  letter: string;
  module: string;
  MVTCode?: string;
  lastUpdateDate: string;
  lastUpdateTime: string;
  fiscal?: {
    fiscalCode: string;
    fiscalPrint: string;
    includeIVA: string;
    chargeIVA: string;
    billable: boolean;
  };
  accounting?: {};
  stock?: {};
  permissions?: {
    allowInsert: boolean;
    allowUpdate: boolean;
    allowDelete: boolean;
    allowZeroTotal: boolean;
    allowZeroQty: boolean;
    allowZeroAmount: boolean;
    allowPriceChange: boolean;
    checkCreditLimit: boolean;
    visibleInMenu: boolean;
    showBalance: boolean;
    showNotes: boolean;
    hidePrices: boolean;
    cashOnly: boolean;
  };
  relations?: {
    relatableTo: string;
    generableFrom: string;
  };
  printing?: {}
}

// Interfaces para estados de documentos
export interface EstadoDocumento {
  name: string;
  description: string;
  action: boolean;
  lastUpdateDate: string;
  lastUpdateTime: string;
  mvta: boolean;
  mcpra: boolean;
  mstock: boolean;
  equipos: boolean;
  door: number;
}

export interface EstadosDocumentosResponse {
  status: string;
  statusMsg?: string;
  data: {
    status: EstadoDocumento[];
  };
  [k: string]: unknown;
}

export interface TiposDocumentosResponse {
  status: string;
  statusMsg?: string;
  data: {
    types: TipoDocumento[];
  };
  [k: string]: unknown;
}

// Interfaces para guardar configuración de picking
export interface PickingConfigPayload {
  documentTypes: string[];
  prepareState: string;
  pickingState: string;
}

export interface PickingConfigResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    documentTypes?: string[];
    prepareState?: string;
    pickingState?: string;
  };
  [k: string]: unknown;
}

export const SettingsAPI = {
  getTiposDocumentos() {
    return http.get<TiposDocumentosResponse>('/config/tipos-documentos');
  },
  
  getEstadosDocumentos() {
    return http.get<EstadosDocumentosResponse>('/config/estados-documentos');
  },
  
  getPickingConfig() {
    return http.get<PickingConfigResponse>('/config/picking');
  },
  
  savePickingConfig(payload: PickingConfigPayload) {
    return http.post<PickingConfigResponse>('/config/picking', payload);
  }
};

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
  moduleKey?: number;
  documentTypes: string[];
  prepareState: string;
  pickingState: string;
  dateFrom?: string;
  daysFromCurrent?: string;
  dateTo?: string;
  daysToCurrent?: string;
  prefijoPicking?: string;
}

export interface PickingConfigResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    moduleKey?: number;
    documentTypes?: string[];
    prepareState?: string;
    pickingState?: string;
    dateFrom?: string;
    daysFromCurrent?: string;
    dateTo?: string;
    daysToCurrent?: string;
    prefijoPicking?: string;
  };
  [k: string]: unknown;
}

// Interfaces para usuarios
export interface User {
  id: number;
  name: string;
  lastName: string;
  level: number;
  deposit: string;
  locations: string;
}

export interface UsersResponse {
  status: string;
  statusMsg?: string;
  data: {
    users: User[];
  };
  [k: string]: unknown;
}

// Interfaces para depósitos
export interface Deposito {
  id: string;
  description: string;
  enabled: boolean;
  prefix: string;
  clientId: string;
  name: string;
  address: string;
  city: string;
  provinceId: number;
  postalCode: string;
  phone: string;
  lastUpdateDate: string;
  lastUpdateTime: string;
  groupCode: string;
  showOnWeb: boolean;
}

export interface DepositosResponse {
  status: string;
  statusMsg?: string;
  data: {
    deposits: Deposito[];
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
  },

  getUsers() {
    return http.get<UsersResponse>('/config/users');
  },

  getDepositos() {
    return http.get<DepositosResponse>('/config/depositos');
  },

  updateUserDestiny(payload: {
    user: number;
    destiny: 'deposit' | 'location';
    deposit?: string;
    location?: string;
  }) {
    return http.post<any>('/config/user-destiny', payload);
  }
};

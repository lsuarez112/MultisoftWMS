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
  dateFrom?: string;
  daysFromCurrent?: string;
  dateTo?: string;
  daysToCurrent?: string;
  prefijoPicking?: string;
  consultarFaltanteSoloDepositoAsignado?: boolean;
  permitirPickearMasQueIndicada?: boolean;
  consolidarDocumentos?: boolean;
  zonasPrioridadPickeo?: string[];
  clientesPrioridadPickeo?: string[];
}

export interface PickingControlConfigPayload {
  moduleKey?: number;
  controlarPickings: boolean;
  controlState?: string;
}

// Interfaces para configuración de packing/armado
export interface PackingConfigPayload {
  moduleKey?: number;
  buildState: string;
  processState?: string;
  dateFrom?: string;
  daysFromCurrent?: string;
  dateTo?: string;
  daysToCurrent?: string;
}

export interface PickingConfigResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    moduleKey?: number;
    documentTypes?: string[];
    prepareState?: string;
    dateFrom?: string;
    daysFromCurrent?: string;
    dateTo?: string;
    daysToCurrent?: string;
    prefijoPicking?: string;
    consultarFaltanteSoloDepositoAsignado?: boolean;
    permitirPickearMasQueIndicada?: boolean;
    consolidarDocumentos?: boolean;
    zonasPrioridadPickeo?: string[];
    clientesPrioridadPickeo?: string[];
  };
  [k: string]: unknown;
}

export interface PickingControlConfigResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    moduleKey?: number;
    controlarPickings?: boolean;
    controlState?: string;
  };
  [k: string]: unknown;
}

export interface PackingConfigResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    moduleKey?: number;
    buildState?: string;
    processState?: string;
    dateFrom?: string;
    daysFromCurrent?: string;
    dateTo?: string;
    daysToCurrent?: string;
  };
  [k: string]: unknown;
}

export interface PackingControlConfigPayload {
  moduleKey?: number;
  controlState?: string;
  documentType?: string;
  documentPrefix?: string;
  controlledDocumentState?: string;
}

export interface PackingControlConfigResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    moduleKey?: number;
    controlState?: string;
    documentType?: string;
    documentPrefix?: string;
    controlledDocumentState?: string;
  };
  [k: string]: unknown;
}

// Interfaces para configuración de remitos
export interface RemitoConfigPayload {
  moduleKey?: number;
  documentPrefix?: number;
}

export interface RemitoConfigResponse {
  status: 'OK' | 'SUCCESS' | 'ERROR' | string;
  statusMsg?: string;
  data?: {
    moduleKey?: number;
    documentPrefix?: number;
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
  asignatedDeposit?: string;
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

// Interfaces para zonas y clientes
export interface Zona {
  id: string;
  desc: string;
}

export interface Cliente {
  id: string;
  desc: string;
}

export interface ZonasResponse {
  status: string;
  statusMsg?: string;
  data?: {
    zones: Zona[];
  };
  [k: string]: unknown;
}

export interface ClientesResponse {
  status: string;
  statusMsg?: string;
  data?: {
    clients: Cliente[];
  };
  [k: string]: unknown;
}

export const SettingsAPI = {
  getTiposDocumentos() {
    return http.get<TiposDocumentosResponse>('/config/tipos-documentos');
  },

  getTiposDocumentosGenerar() {
    return http.get<TiposDocumentosResponse>('/config/tipos-documentos-generar');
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

  getPickingControlConfig() {
    return http.get<PickingControlConfigResponse>('/config/picking-control');
  },

  savePickingControlConfig(payload: PickingControlConfigPayload) {
    return http.post<PickingControlConfigResponse>('/config/picking-control', payload);
  },

  getUsers() {
    return http.get<UsersResponse>('/config/users');
  },

  getDepositos() {
    return http.get<DepositosResponse>('/config/depositos');
  },

  updateUserDestiny(payload: {
    user: number;
    destiny: 'deposit' | 'asignatedDeposit' | 'location';
    deposit?: string;
    location?: string;
  }) {
    return http.post<any>('/config/user-destiny', payload);
  },

  getPackingConfig() {
    return http.get<PackingConfigResponse>('/config/packing');
  },

  savePackingConfig(payload: PackingConfigPayload) {
    return http.post<PackingConfigResponse>('/config/packing', payload);
  },

  getPackingControlConfig() {
    return http.get<PackingControlConfigResponse>('/config/packing-control');
  },

  savePackingControlConfig(payload: PackingControlConfigPayload) {
    return http.post<PackingControlConfigResponse>('/config/packing-control', payload);
  },

  getRemitoConfig() {
    return http.get<RemitoConfigResponse>('/config/remitos');
  },

  saveRemitoConfig(payload: RemitoConfigPayload) {
    return http.post<RemitoConfigResponse>('/config/remitos', payload);
  },

  // Funciones para zonas y clientes
  getZonas() {
    return http.get<ZonasResponse>('/config/zones');
  },

  getClientes() {
    return http.get<ClientesResponse>('/config/clients');
  }
};
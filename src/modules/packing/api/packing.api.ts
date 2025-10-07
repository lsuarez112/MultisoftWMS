import { http } from '@/lib/http';

// Interfaces para la respuesta del endpoint /packing/data
export interface PackingItemDates {
    document: string;
    time: string;
    movement: string;
    lastUpdateDate: string;
    lastUpdateTime: string;
    delivery: string;
    expiration: string;
}

export interface PackingItem {
    id: string;
    renglon: string;
    code: string;
    providerCode: string;
    alternativeCode: string;
    description: string;
    quantity: number;
    quantityReq: number;
    delivered: number;
    canceled: number;
    brand: string;
    observation: string;
    despacho: string;
    loteSerie: string;
    nroSerie: string;
    color: string;
    userId: number;
    deposit: string;
    location: string;
    costCenter: string;
    zone: string;
    branch: string;
    dates: PackingItemDates;
    picked: number;
    pickingObs: string;
    packed: number;
    pickingLocation: string;
    packingObs: string;
}

export interface PackingClient {
    id: string;
    description: string;
}

export interface PackingState {
    id: string;
    description: string;
}

export interface PackingCostCenter {
    id: string;
    description: string;
}

export interface PackingDocumentDates {
    document: string;
    time: string;
    expiration: string;
    lastUpdateDate: string;
    lastUpdateTime: string;
    expiration2: string;
    expiration3: string;
    lastDeliveryDate: string;
}

export interface PackingDocument {
    id: string;
    renglon: string;
    consolidated: string;
    letter: string;
    prefix: string;
    number: string;
    docType: string;
    costCenter: PackingCostCenter;
    zone: string;
    codCom: string;
    observation1: string;
    observation2: string;
    branch: string;
    authorizedBy: number;
    status: string;
    observations: string;
    dates: PackingDocumentDates;
    client: PackingClient;
    state: PackingState;
    items: PackingItem[];
}

export interface PackingDataResponse {
    data: {
        documents: PackingDocument[];
    };
    documentsCount: number;
    status: string;
    statusCode: number;
    statusMsg: string;
    [k: string]: unknown;
}

// Interfaces para SavePackingItem
export interface SavePackingItemRequest {
    recno: string;
    renglon: string;
    code: string;
    quantity: number;
}

export interface SavePackingItemResponse {
    status: string;
    statusCode: number;
    statusMsg?: string;
    [k: string]: unknown;
}

export interface StartPackingRequest {
    recno: string;
}

export interface StartPackingResponse {
    status: string;
    statusCode: number;
    statusMsg?: string;
    [k: string]: unknown;
}

export interface ClosePackingRequest {
    recno: string;
    mode: 'MODQUANTITY' | 'FINISH' | 'PROCESS' | 'CANCEL';
}

export interface ClosePackingResponse {
    status: string;
    statusCode: number;
    statusMsg?: string;
    [k: string]: unknown;
}

export interface SavePackingObservationRequest {
    recno: string;
    observation: string;
}

export interface SavePackingObservationResponse {
    status: string;
    statusCode: number;
    statusMsg?: string;
    [k: string]: unknown;
}

// API del módulo de packing
export const PackingAPI = {
    /**
     * Obtiene los datos de packing disponibles
     * @param recno - Parámetro opcional de filtrado
     * @returns Promise con los datos de packing
     */
    getPackingData(recno?: string) {
        const queryString = recno ? `?recno=${recno}` : '';
        return http.get<PackingDataResponse>(`/packing/data${queryString}`);
    },

    /**
     * Obtiene la vista de usuario configurada
     * @returns Promise con la vista de usuario actual
     */
    getUserView() {
        return http.get<{ status: string; statusCode: number; data: { userView: 'documentos' | 'clientes' }; [k: string]: unknown }>('/packing/userview');
    },

    /**
     * Establece la vista de usuario
     * @param userView - Tipo de vista a establecer
     * @returns Promise con la vista de usuario actualizada
     */
    setUserView(userView: 'documentos' | 'clientes') {
        return http.post<{ status: string; statusCode: number; data: { userView: 'documentos' | 'clientes' }; [k: string]: unknown }>('/packing/userview', { userView });
    },

    /**
     * Guarda un item de packing
     * @param payload - Datos del item a guardar
     * @returns Promise con la respuesta del servidor
     */
    savePackingItem(payload: SavePackingItemRequest) {
        return http.post<SavePackingItemResponse>('/packing/item', payload);
    },

    /**
     * Inicia el proceso de packing para un documento
     * @param payload - Datos para iniciar el packing
     * @returns Promise con la respuesta del servidor
     */
    startPacking(payload: StartPackingRequest) {
        return http.post<StartPackingResponse>('/packing/start', payload);
    },

    /**
     * Cierra o procesa un documento de packing
     * @param payload - Datos para cerrar/procesar el packing
     * @returns Promise con la respuesta del servidor
     */
    closePacking(payload: ClosePackingRequest) {
        return http.post<ClosePackingResponse>('/packing/close', payload);
    },

    /**
     * Guarda la observación del documento de packing
     * @param payload - Datos de la observación a guardar
     * @returns Promise con la respuesta del servidor
     */
    savePackingObservation(payload: SavePackingObservationRequest) {
        return http.post<SavePackingObservationResponse>('/packing/observation', payload);
    }
};

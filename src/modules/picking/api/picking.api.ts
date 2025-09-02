import { http } from '@/lib/http';

export interface PickingDataResponse {
    status: string;
    statusMsg?: string;
    data?: any;
    [k: string]: unknown;
}

export interface PickingItemsResponse {
    status: string;
    statusMsg?: string;
    data?: any;
    [k: string]: unknown;
}

export interface ProcessPickingRequest {
    pickingRecnos: (number | string)[];
    deposit?: string; // Filtro de depósito opcional
    location?: string; // Filtro de ubicación opcional
}

export interface ProcessPickingResponse {
    status: string;
    statusMsg?: string;
    data?: {
        id: number;
        [k: string]: unknown;
    };
    [k: string]: unknown;
}

export const PickingAPI = {

    getPickingData(params: { 
        recnos?: string;
        deposit?: string;
        location?: string;
    } = {}) {
        const searchParams = new URLSearchParams();
        
        if (params.recnos) {
            searchParams.append('recnos', params.recnos);
        }
        
        if (params.deposit) {
            searchParams.append('deposit', params.deposit);
        }
        
        if (params.location) {
            searchParams.append('location', params.location);
        }
        
        const queryString = searchParams.toString();
        const url = queryString ? `/picking/data?${queryString}` : '/picking/data';
        
        return http.get<PickingDataResponse>(url);
    },

    getPickingItems(params: {
        picking?: string;
        documentos?: string;
        iuf?: string;
        prefijoDePickeo?: string;
        numeroDePickeo?: string;
        sucursal?: string;
    } = {}) {
        const searchParams = new URLSearchParams();
        
        // Agregar parámetros dinámicos
        if (params.picking) {
            searchParams.append('picking', params.picking);
        }
        if (params.documentos) {
            searchParams.append('documentos', params.documentos);
        }
        
        // Parámetros por defecto (pueden ser sobrescritos)
        const defaultParams = {
            iuf: params.iuf || '1234567890',
            prefijoDePickeo: params.prefijoDePickeo || '1234567890',
            numeroDePickeo: params.numeroDePickeo || '1234567890',
            sucursal: params.sucursal || '1234567890',
        };
        
        Object.entries(defaultParams).forEach(([key, value]) => {
            searchParams.append(key, value);
        });
        
        return http.get<PickingItemsResponse>(`/picking/items?${searchParams.toString()}`);
    },

    /**
     * Procesa múltiples pickings seleccionados
     * @param request - Objeto con los recnos de los pickings a procesar
     * @returns Promise con la respuesta del servidor que incluye el ID del picking procesado
     */
    processPickingSelection(request: ProcessPickingRequest) {
        console.log('request', request);
        return http.post<ProcessPickingResponse>('/picking/process', request);
    }

}

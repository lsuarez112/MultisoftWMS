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

export const PickingAPI = {

    getPickingData(params: { recnos?: string } = {}) {
        const searchParams = new URLSearchParams();
        
        if (params.recnos) {
            searchParams.append('recnos', params.recnos);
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
    }

}

import { http } from '@/lib/http';
import type { Deposito, DepositosResponse } from '@/modules/settings/api/settings.api';

export interface RemitoData {
    id: string;
    numero: string;
    fecha: string;
    depositoOrigen: string;
    depositoDestino: string;
    estado: string;
    items: RemitoItem[];
}

export interface RemitoItem {
    id: string;
    codigo: string;
    descripcion: string;
    cantidad: number;
    ubicacion: string;
}

export interface RemitoResponse {
    status: string;
    statusMsg?: string;
    data: {
        remitos: RemitoData[];
    };
    [k: string]: unknown;
}

export interface ArticuloInfo {
    code: string;
    description: string;
    alternativeCode?: string;
    brand?: string;
    basePrice: number;
    currency: string;
    stock: number;
    unit: string;
    defaultLocation: string;
    active: boolean;
    vatIncluded: boolean;
    photoUrl?: string;
    lastUpdateDate: string;
    calculatedStock: number;
}

export interface ArticuloInfoResponse {
    status: string;
    statusMsg?: string;
    data?: ArticuloInfo;
    [k: string]: unknown;
}

export interface RemitoTransferenciaPayload {
    depositoOrigen: string;
    depositoDestino: string;
    articulos: {
        codigo: string;
        cantidad: number;
    }[];
}

export interface RemitoTransferenciaResponse {
    status: string;
    statusMsg?: string;
    data?: {
        id: string;
        numero: string;
        fecha: string;
    };
    [k: string]: unknown;
}

export const RemitoAPI = {
    getDepositos() {
        return http.get<DepositosResponse>('/config/depositos');
    },
    
    getArticuloInfo(code: string, deposit: string) {
        const params = new URLSearchParams({ code, deposit });
        return http.get<ArticuloInfoResponse>(`/remitos/article?${params.toString()}`);
    },
    
    crearRemitoTransferencia(payload: RemitoTransferenciaPayload) {
        return http.post<RemitoTransferenciaResponse>('/remitos/create', payload);
    },
};

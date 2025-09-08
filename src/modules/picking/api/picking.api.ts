import { http } from '@/lib/http';

// Interfaces para la estructura de datos del endpoint /picking/data
export interface PickingDataResponse {
    status: string;
    statusMsg?: string;
    statusCode?: number;
    data?: {
        pickings: PickingItem[];
        documents: DocumentItem[];
    };
    documentsCount: number;
    pickingsCount: number;
    [k: string]: unknown;
}

// Interface para un picking individual
export interface PickingItem {
    prefix: string;
    number: string;
    createDate: string;
    createTime: string;
    pickingUser: number;
    pickingDate: string;
    pickingTime: string;
    documents: DocumentItem[];
}

// Interface para un documento individual
export interface DocumentItem {
    id: string;
    renglon: string;
    consolidated: string;
    letter: string;
    prefix: string;
    number: string;
    docType: string;
    costCenter: {
        id: string;
        description: string;
    };
    zone: string;
    codCom: string;
    observation1: string;
    observation2: string;
    branch: string;
    authorizedBy: number;
    status: string;
    observations: string;
    dates: {
        document: string;
        time: string;
        expiration: string;
        lastUpdateDate: string;
        lastUpdateTime: string;
        expiration2: string;
        expiration3: string;
        lastDeliveryDate: string;
    };
    client: {
        id: string;
        description: string;
    };
    state: {
        id: string;
        description: string;
    };
    items: DocumentItemDetail[];
}

// Interface para un item individual dentro de un documento
export interface DocumentItemDetail {
    id: string;
    renglon: string;
    code: string;
    status?: string;
    pickingStatus?: string;
    providerCode: string;
    alternativeCode: string;
    description: string;
    quantity: number;
    delivered: number;
    canceled: number;
    picked: number;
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
    dates: {
        document: string;
        time: string;
        movement: string;
        lastUpdateDate: string;
        lastUpdateTime: string;
        delivery: string;
        expiration: string;
    };
}

// Interface para datos procesados de la tarjeta de consolidado
export interface PickingCardData {
    id: string;
    pedidos: string;
    clientes: string;
    zonas: string;
    depositos: string;
    fecha: string;
    totalItems: number;
    estado: string;
    prioridad?: string;
}

// Interface para un picking consolidado (múltiples documentos)
export interface PickingConsolidado {
    prefix: number;                 // Número entero del prefijo
    number: string;                 // String de 8 caracteres del número
    tipo: 'Picking Individual' | 'Consolidado de Picking';
    documentos: DocumentItem[];     // Array de documentos
    pedidos: string;               // Concatenación de números de documentos
    clientes: string;              // Concatenación de clientes únicos (code) description
    zonas: string;                 // Concatenación de zonas únicas
    depositos: string;             // Concatenación de depósitos únicos
    ubicaciones: string;           // Concatenación de ubicaciones únicas
    fecha: string;                 // createDate del picking
    totalItems: number;            // Suma total de items de todos los documentos
    estado: string;                // Estado del picking
    prioridad?: string;            // Prioridad más alta del grupo
    itemsConsolidados?: Array<{    // Items consolidados por código de artículo
        code: string;
        description: string;
        quantity: number;
        deposit: string;
        location: string;
        alternativeCode?: string;
        brand?: string;
        depositos: string[];
        ubicaciones: string[];
    }>;
}

// Interface para un documento consolidado (agrupado por campo consolidated)
export interface DocumentConsolidado {
    consolidatedId: string;        // Valor del campo consolidated
    documentos: DocumentItem[];    // Array de documentos con mismo consolidated
    pedidos: string;               // Concatenación de números de documentos
    clientes: string;              // Concatenación de clientes únicos (code) description
    zonas: string;                 // Concatenación de zonas únicas
    depositos: string;             // Concatenación de depósitos únicos
    ubicaciones: string;           // Concatenación de ubicaciones únicas
    fecha: string;                 // Fecha del primer documento
    totalItems: number;            // Suma total de items de todos los documentos
    estado: string;                // Estado del consolidado
    prioridad?: string;            // Prioridad más alta del grupo
    itemsConsolidados?: Array<{    // Items consolidados por código de artículo
        code: string;
        description: string;
        quantity: number;
        deposit: string;
        location: string;
        alternativeCode?: string;
        brand?: string;
        depositos: string[];
        ubicaciones: string[];
    }>;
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

export interface ValidateItemLocationRequest {
    location: string;
    code?: string;
    prefix?: string;
    number?: string;
}

export interface ValidateItemLocationResponse {
    status: string;
    statusMsg?: string;
    data?: {
        isValid: boolean;
        location: string;
        code?: string;
        message?: string;
        [k: string]: unknown;
    };
    [k: string]: unknown;
}

// Funciones de utilidad para procesar datos de consolidación
export const PickingDataProcessor = {
    
    /**
     * Consolida items por código de artículo, sumando cantidades
     */
    consolidarItemsPorArticulo(documentos: DocumentItem[]): Array<{
        code: string;
        description: string;
        quantity: number;
        deposit: string;
        location: string;
        alternativeCode?: string;
        brand?: string;
        depositos: string[];
        ubicaciones: string[];
    }> {
        const itemsConsolidados = new Map<string, {
            code: string;
            description: string;
            quantity: number;
            deposit: string;
            location: string;
            alternativeCode?: string;
            brand?: string;
            depositos: string[];
            ubicaciones: string[];
        }>();
        
        documentos.forEach(doc => {
            doc.items.forEach(item => {
                const key = item.code; // Consolidar solo por código de artículo
                
                if (itemsConsolidados.has(key)) {
                    // Sumar cantidad al item existente
                    const itemExistente = itemsConsolidados.get(key)!;
                    itemExistente.quantity += item.quantity;
                    
                    // Agregar depósito y ubicación si no están ya incluidos
                    if (!itemExistente.depositos.includes(item.deposit)) {
                        itemExistente.depositos.push(item.deposit);
                    }
                    if (!itemExistente.ubicaciones.includes(item.location)) {
                        itemExistente.ubicaciones.push(item.location);
                    }
                } else {
                    // Crear nuevo item consolidado
                    itemsConsolidados.set(key, {
                        code: item.code,
                        description: item.description,
                        quantity: item.quantity,
                        deposit: item.deposit,
                        location: item.location,
                        alternativeCode: item.alternativeCode,
                        brand: item.brand,
                        depositos: [item.deposit],
                        ubicaciones: [item.location]
                    });
                }
            });
        });
        
        return Array.from(itemsConsolidados.values());
    },
    
    /**
     * Procesa un picking y determina si es individual o consolidado
     */
    procesarPicking(picking: PickingItem): PickingConsolidado {
        const documentos = picking.documents || [];
        const esConsolidado = documentos.length > 1;
        
        // Extraer datos únicos de todos los documentos
        const clientes = [...new Set(documentos.map(doc => 
            `(${doc.client.id}) ${doc.client.description}`
        ))];
        const zonas = [...new Set(documentos.map(doc => doc.zone))];
        const depositos = [...new Set(documentos.flatMap(doc => 
            doc.items.map(item => item.deposit)
        ))];
        const ubicaciones = [...new Set(documentos.flatMap(doc => 
            doc.items.map(item => item.location)
        ))];
        
        // Consolidar items por artículo y calcular total real
        const itemsConsolidados = this.consolidarItemsPorArticulo(documentos);
        const totalItems = itemsConsolidados.reduce((total, item) => total + item.quantity, 0);
        
        return {
            prefix: parseInt(picking.prefix),
            number: picking.number,
            tipo: esConsolidado ? 'Consolidado de Picking' : 'Picking Individual',
            documentos,
            pedidos: documentos.map(doc => {
              const letter = doc.letter && doc.letter.trim() !== '' ? doc.letter : '';
              const prefix = doc.prefix;
              const number = doc.number;
              
              if (letter) {
                return `${letter}-${prefix}-${number}`;
              } else {
                return `${prefix}-${number}`;
              }
            }).join(', '),
            clientes: clientes.join(', '),
            zonas: zonas.join(', '),
            depositos: depositos.join(', '),
            ubicaciones: ubicaciones.join(', '),
            fecha: picking.createDate,
            totalItems,
            estado: documentos[0]?.status || 'N/A',
            itemsConsolidados
        };
    },
    
    /**
     * Agrupa documentos por el campo consolidated
     */
    agruparDocumentosPorConsolidated(documents: DocumentItem[]): DocumentConsolidado[] {
        const grupos = new Map<string, DocumentItem[]>();
        
        // Agrupar documentos por campo consolidated
        documents.forEach(doc => {
            const consolidatedId = doc.consolidated;
            if (!grupos.has(consolidatedId)) {
                grupos.set(consolidatedId, []);
            }
            grupos.get(consolidatedId)!.push(doc);
        });
        
        // Convertir grupos a DocumentConsolidado
        return Array.from(grupos.entries()).map(([consolidatedId, documentos]) => {
            // Extraer datos únicos
            const clientes = [...new Set(documentos.map(doc => 
                `(${doc.client.id}) ${doc.client.description}`
            ))];
            const zonas = [...new Set(documentos.map(doc => doc.zone))];
            const depositos = [...new Set(documentos.flatMap(doc => 
                doc.items.map(item => item.deposit)
            ))];
            const ubicaciones = [...new Set(documentos.flatMap(doc => 
                doc.items.map(item => item.location)
            ))];
            
            // Consolidar items por artículo y calcular total real
            const itemsConsolidados = this.consolidarItemsPorArticulo(documentos);
            const totalItems = itemsConsolidados.reduce((total, item) => total + item.quantity, 0);
            
            return {
                consolidatedId,
                documentos,
                pedidos: documentos.map(doc => {
                  const letter = doc.letter && doc.letter.trim() !== '' ? doc.letter : '';
                  const prefix = doc.prefix;
                  const number = doc.number;
                  
                  if (letter) {
                    return `${letter}-${prefix}-${number}`;
                  } else {
                    return `${prefix}-${number}`;
                  }
                }).join(', '),
                clientes: clientes.join(', '),
                zonas: zonas.join(', '),
                depositos: depositos.join(', '),
                ubicaciones: ubicaciones.join(', '),
                fecha: documentos[0]?.dates.document || 'N/A',
                totalItems,
                estado: documentos[0]?.status || 'N/A',
                itemsConsolidados
            };
        });
    }
};

export const PickingAPI = {

    getPickingData(params: { 
        prefix?: string;
        number?: string;
        recnos?: string;
        deposit?: string;
        location?: string;
    } = {}) {
        const searchParams = new URLSearchParams();
        
        if (params.prefix) {
            searchParams.append('prefix', params.prefix);
        }
        
        if (params.number) {
            searchParams.append('number', params.number);
        }
        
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
        return http.post<ProcessPickingResponse>('/picking/process', request);
    },

    /**
     * Valida si una ubicación es correcta para un item específico
     * @param request - Objeto con la ubicación y datos del item a validar
     * @param request.location - Ubicación a validar (requerido)
     * @param request.itemCode - Código del artículo (opcional)
     * @param request.prefix - Prefijo del picking (opcional)
     * @param request.number - Número del picking (opcional)
     * @param request.documentId - ID del documento (opcional)
     * @param request.deposit - Depósito (opcional)
     * @returns Promise con la respuesta del servidor indicando si la ubicación es válida
     */
    validateItemLocation(request: ValidateItemLocationRequest) {
        return http.post<ValidateItemLocationResponse>('/picking/validate-location', request);
    }

}

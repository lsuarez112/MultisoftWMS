import { http } from '@/lib/http';

// Interface para los datos del usuario que realizó el pickeo
export interface PickingUserData {
  name: string;
  lastName: string;
}

// Interface para un item individual de control de picking
export interface PickingControlItem {
  // Campos base del picking (similar a PickingItem pero con fechas adicionales)
  prefix: string;
  number: string;
  createDate: string;
  createTime: string;
  pickingUser: number;
  pickingUserData: PickingUserData;
  pickingDate: string;
  pickingTime: string;
  pickingEndDate: string;
  pickingEndTime: string;
  controlObservations?: string;
  documents: PickingControlDocumentItem[];
}

// Interface para un documento individual de control
export interface PickingControlDocumentItem {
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
  items: PickingControlItemDetail[];
}

// Interface para items dentro de los documentos
export interface PickingControlItemDetail {
  status: string;
  pickingStatus: string;
  isControllable: boolean;
  id: string;
  renglon: string;
  code: string;
  providerCode: string;
  alternativeCode: string;
  description: string;
  quantity: number;
  delivered: number;
  canceled: number;
  picked: number;
  calculatedStock: number;
  pickingObs: string;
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
  reprocessQuantity: number;
  reprocessReasons: string;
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

// Interface para los datos de control de picking (igual estructura que picking)
export interface PickingControlData {
  pickings: PickingControlItem[];
  documents: PickingControlDocumentItem[];
  documentsCount: number;
  pickingsCount: number;
}

// Interface para la respuesta completa del API
export interface PickingControlApiResponse {
  pickingsControl: PickingControlItem[];
}

// Interface para la respuesta de control de picking
export interface PickingControlResponse {
  status: string;
  statusMsg?: string;
  data?: PickingControlApiResponse;
  [key: string]: any;
}

// Interface para la respuesta del reproceso
export interface ReprocessResponse {
  status: string;
  code: string;
  message: string;
  [key: string]: any;
}

// Interface para la respuesta del cierre de control
export interface CloseControlResponse {
  status: string;
  message: string;
  [key: string]: any;
}

// Interface para la respuesta del inicio de control
export interface StartControlResponse {
  status: string;
  message: string;
  [key: string]: any;
}

// API de control de picking
export const PickingControlAPI = {

  // Iniciar control de picking
  startControl(body: {
    prefix: string;
    number: string;
  }) {
    const url = `/pickingcontrol/start`;

    return http.post<StartControlResponse>(url, body);
  },

  // Obtener datos de control de picking (con o sin parámetros)
  getData(params?: {
    prefix: string;
    number: string;
  }) {
    if (params) {
      const searchParams = new URLSearchParams();
      searchParams.append('prefix', params.prefix);
      searchParams.append('number', params.number);

      const queryString = searchParams.toString();
      const url = `/pickingcontrol/data?${queryString}`;

      return http.get<PickingControlResponse>(url);
    } else {
      return http.get<PickingControlResponse>('/pickingcontrol/data');
    }
  },

  // Retornar item a repickeo
  returnToPicking(params: {
    prefix: string;
    number: string;
    code: string;
  }, body: {
    reprocessReasons: string;
  }) {
    const searchParams = new URLSearchParams();
    searchParams.append('prefix', params.prefix);
    searchParams.append('number', params.number);
    searchParams.append('code', params.code);

    const queryString = searchParams.toString();
    const url = `/pickingcontrol/reprocess?${queryString}`;

    return http.post<ReprocessResponse>(url, body);
  },

  // Cerrar control de picking
  closeControl(body: {
    prefix: string;
    number: string;
    observation: string;
  }) {
    const url = `/pickingcontrol/close`;

    return http.post<CloseControlResponse>(url, body);
  }
};

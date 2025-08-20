import { http } from '@/lib/http';

export interface PickingDataResponse {
    status: string;
    statusMsg?: string;
    data?: any;
    [k: string]: unknown;
}

export const PickingAPI = {

    getPickingData() {
        return http.get<PickingDataResponse>('/picking/data');
    }

}

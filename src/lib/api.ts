import { AuthAPI } from '../modules/auth/api/auth.api';
import { SettingsAPI } from '../modules/settings/api/settings.api';
import { PickingAPI } from '../modules/picking/api/picking.api';
import { PackingAPI } from '../modules/packing/api/packing.api';
import { PackingControlAPI } from '../modules/packing-control/api/packing-control.api';

export const API = {
  auth: AuthAPI,
  settings: SettingsAPI,
  picking: PickingAPI,
  packing: PackingAPI,
  packingControl: PackingControlAPI,
};
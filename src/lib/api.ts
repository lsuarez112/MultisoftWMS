import { AuthAPI } from '../modules/auth/api/auth.api';
import { SettingsAPI } from '../modules/settings/api/settings.api';
import { PickingAPI } from '../modules/picking/api/picking.api';

export const API = {
  auth: AuthAPI,
  settings: SettingsAPI,
  picking: PickingAPI,
};
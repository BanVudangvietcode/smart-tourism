export const D4_CENTER: [number, number] = [10.7613, 106.7056];

export const STORAGE_KEYS = {
  token: 'sw_token',
  adminTokenFallback: 'auth_token',
  user: 'sw_user',
  deviceId: 'sw_device_id',
  language: 'sw_language',
} as const;

export const APP_EVENTS = {
  poiUpdated: 'smart_tourism_poi_updated',
} as const;

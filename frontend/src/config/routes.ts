export const ROUTES = {
  home: '/',
  login: '/login',
  admin: '/admin',
  tab: (tab: 'home' | 'map' | 'places' | 'food' | 'tours') => `/?tab=${tab}`,
} as const;

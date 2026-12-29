// Adresa e backend-it (Laravel). Lokalisht vjen nga .env, online nga paneli i hosting-ut.
export const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8003';

// Ku ndodhen fotot e produkteve
export const STORAGE_URL = `${API_URL}/storage`;
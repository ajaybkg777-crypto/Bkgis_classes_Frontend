import { installColdStartRecovery } from './coldStartRecovery';
import axios from 'axios';

export const api = axios.create({
  // Production requests use the checked-in Vercel proxy, including secure cookies.
  baseURL: import.meta.env.PROD ? '/api/v1' : (import.meta.env.VITE_API_BASE_URL || '/api/v1'),
  timeout: 60_000,
  withCredentials: true,
});

installColdStartRecovery(api);

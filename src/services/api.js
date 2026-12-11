import { createBackendConnection,installBackendGate } from './backendConnection';
import { installColdStartRecovery } from './coldStartRecovery';
import axios from 'axios';

export const api = axios.create({
  // Production requests use the same-origin hosting proxy, including secure cookies.
  baseURL: import.meta.env.PROD ? '/api/v1' : (import.meta.env.VITE_API_BASE_URL || '/api/v1'),
  timeout: 60_000,
  withCredentials: true,
});

const readiness=axios.create({baseURL:api.defaults.baseURL,withCredentials:true});
export const backendConnection=createBackendConnection({probe:async timeout=>{
  const response=await readiness.get('/ready',{timeout,headers:{'Cache-Control':'no-cache'}});
  return response.data?.data?.status==='ready';
}});
installBackendGate(api,backendConnection);
installColdStartRecovery(api,{connection:backendConnection});

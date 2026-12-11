import axios from 'axios';

export const api = axios.create({
  // Production requests use the same-origin hosting proxy, including secure cookies.
  baseURL: import.meta.env.PROD ? '/api/v1' : (import.meta.env.VITE_API_BASE_URL || '/api/v1'),
  timeout: 60_000,
  withCredentials: true,
});

// Reject hosting error pages without probing readiness or replaying requests.
api.interceptors.response.use(response=>{
  if(/text\/html/i.test(response.headers?.['content-type']||''))throw Object.assign(new Error('The API returned an unexpected page. Please try again.'),{code:'INVALID_API_RESPONSE'});
  return response;
});

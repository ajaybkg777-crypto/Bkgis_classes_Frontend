import axios from 'axios';

export const api = axios.create({
  // Public student requests go directly to Hostinger; admin cookie sessions use a separate app.
  baseURL: import.meta.env.PROD ? 'https://veteran-darkgoldenrod-bison-02.hostingersite.com/api/v1' : (import.meta.env.VITE_API_BASE_URL || '/api/v1'),
  timeout: 60_000,
  withCredentials: false,
});

// Reject hosting error pages without probing readiness or replaying requests.
api.interceptors.response.use(response=>{
  if(/text\/html/i.test(response.headers?.['content-type']||''))throw Object.assign(new Error('The API returned an unexpected page. Please try again.'),{code:'INVALID_API_RESPONSE'});
  return response;
});

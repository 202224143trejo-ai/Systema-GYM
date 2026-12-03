import axios from 'axios';

// Instancia de Axios con la URL base del backend (viene del archivo .env)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Antes de cada petición: si hay token guardado, se manda en el header Authorization
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Después de cada respuesta: si llega un 401 (excepto en el login), se cierra la sesión
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const estado = error.response?.status;
    const url = error.config?.url || '';
    const metodo = (error.config?.method || '').toLowerCase();
    const esLogin = metodo === 'post' && url.includes('/auth/login');

    if (estado === 401 && !esLogin) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
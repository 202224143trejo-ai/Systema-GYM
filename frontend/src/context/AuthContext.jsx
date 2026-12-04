import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Lee el usuario guardado en localStorage (si existe y es válido)
function leerUsuarioGuardado() {
  try {
    const guardado = localStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // Al cargar la app, se recupera la sesión guardada
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);

  // Guarda la sesión: se llama con el token y el usuario que regresa POST /auth/login
  const login = (nuevoToken, nuevoUsuario) => {
    localStorage.setItem('token', nuevoToken);
    localStorage.setItem('usuario', JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  };

  // Cierra la sesión: borra el token y el usuario
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
  };

  const valor = {
    token,
    usuario,
    estaAutenticado: Boolean(token),
    login,
    logout,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// Para usar la sesión en cualquier componente: const { usuario, login, logout } = useAuth();
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Protege las pantallas privadas: si no hay sesión, manda al login
function RutaProtegida() {
  const { estaAutenticado } = useAuth();

  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  // Si hay sesión, muestra la pantalla que se pidió
  return <Outlet />;
}

export default RutaProtegida;
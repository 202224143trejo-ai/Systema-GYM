import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Barra superior: nombre del usuario y botón para cerrar sesión
function Navbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  // Borra el token y el usuario (AuthContext) y regresa al login
  const cerrarSesion = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 24px',
        borderBottom: '1px solid #ddd',
        fontFamily: 'sans-serif',
      }}
    >
      <strong>Sistema GYM</strong>
      <div>
        <span style={{ marginRight: 12 }}>
          {usuario?.nombre} ({usuario?.rol})
        </span>
        <button onClick={cerrarSesion}>Cerrar sesión</button>
      </div>
    </nav>
  );
}

export default Navbar;
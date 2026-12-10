import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import ClientesLista from './pages/ClientesLista.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Navbar from './components/Navbar.jsx';

// Diseño de las pantallas privadas: barra arriba y la página abajo
function LayoutPrivado() {
  return (
    <>
      <Navbar />
      <main style={{ padding: 24, fontFamily: 'sans-serif' }}>
        <Outlet />
      </main>
    </>
  );
}

function App() {
  return (
    <Routes>
      {/* Pantallas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />

      {/* Pantallas privadas: solo con sesión */}
      <Route element={<RutaProtegida />}>
        <Route element={<LayoutPrivado />}>
          <Route path="/clientes" element={<ClientesLista />} />
        </Route>
      </Route>

      {/* Cualquier otra dirección va a /clientes (y si no hay sesión, al login) */}
      <Route path="*" element={<Navigate to="/clientes" replace />} />
    </Routes>
  );
}

export default App;
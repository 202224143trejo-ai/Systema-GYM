import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import ClienteForm from './pages/ClienteForm.jsx';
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

// Lugar de la lista de clientes: se reemplaza por ClientesLista.jsx en la T-26
function ClientesPendiente() {
  return (
    <div>
      <h2>Clientes</h2>
      <p>Aquí irá la lista de clientes (T-26).</p>
    </div>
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
          <Route path="/clientes" element={<ClientesPendiente />} />
          <Route path="/clientes/nuevo" element={<ClienteForm />} />
        </Route>
      </Route>

      {/* Cualquier otra dirección va a /clientes (y si no hay sesión, al login) */}
      <Route path="*" element={<Navigate to="/clientes" replace />} />
    </Routes>
  );
}

export default App;
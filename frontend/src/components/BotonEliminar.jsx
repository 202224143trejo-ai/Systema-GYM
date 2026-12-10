import { useState } from 'react';
import api from '../api/api.js';
import Mensaje from './Mensaje.jsx';

// T-30: botón "Eliminar" con confirmación, conectado a DELETE /api/clientes/:id (RF-10, RNF-06)
// Uso en la lista:   <BotonEliminar id={cliente._id} nombre={cliente.nombre} onEliminado={(id) => setClientes(clientes.filter((c) => c._id !== id))} />
// Uso en el detalle: <BotonEliminar id={cliente._id} nombre={cliente.nombre} onEliminado={() => navigate('/clientes')} />
function BotonEliminar({ id, nombre, onEliminado }) {
  const [error, setError] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const eliminar = async () => {
    // Confirmación antes de borrar (la eliminación es permanente, RN-07)
    const confirmado = window.confirm(`¿Seguro que quieres eliminar a ${nombre}? Esta acción no se puede deshacer.`);
    if (!confirmado) return;

    setError(null);
    setEliminando(true);
    try {
      await api.delete(`/clientes/${id}`);
      if (onEliminado) onEliminado(id);
    } catch (err) {
      // Si es recepcionista, la API responde 403 "No tienes permiso para esta acción" (CL-14)
      setError(err);
    } finally {
      setEliminando(false);
    }
  };

  const estiloBoton = {
    padding: '6px 12px',
    background: '#c62828',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
  };

  return (
    <div style={{ display: 'inline-block' }}>
      <button type="button" onClick={eliminar} disabled={eliminando} style={estiloBoton}>
        {eliminando ? 'Eliminando...' : 'Eliminar'}
      </button>
      <Mensaje error={error} />
    </div>
  );
}

export default BotonEliminar;

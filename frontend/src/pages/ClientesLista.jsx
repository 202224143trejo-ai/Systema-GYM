import { useEffect, useState } from 'react';
import api from '../api/api.js';
import Mensaje from '../components/Mensaje.jsx';

// Muestra la fecha tal como se guardó (UTC), sin que se recorra un día por la zona horaria
function formatearFecha(fecha) {
  if (!fecha) return '-';
  return new Date(fecha).toLocaleDateString('es-MX', {
    timeZone: 'UTC',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

const estiloCelda = { padding: '8px 12px', borderBottom: '1px solid #ddd', textAlign: 'left' };

function ClientesLista() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Al abrir la página se piden los clientes a GET /api/clientes
  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await api.get('/clientes');
        setClientes(data);
      } catch (err) {
        setError(err);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  if (cargando) {
    return <p>Cargando clientes...</p>;
  }

  return (
    <div style={{ textAlign: 'left' }}>
      <h2>Clientes</h2>

      <Mensaje error={error} />

      {!error && clientes.length === 0 && <p>No hay clientes registrados.</p>}

      {clientes.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={estiloCelda}>Nombre</th>
              <th style={estiloCelda}>Teléfono</th>
              <th style={estiloCelda}>Plan</th>
              <th style={estiloCelda}>Vencimiento</th>
              <th style={estiloCelda}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cliente) => (
              <tr key={cliente._id}>
                <td style={estiloCelda}>{cliente.nombre}</td>
                <td style={estiloCelda}>{cliente.telefono}</td>
                <td style={estiloCelda}>{cliente.plan}</td>
                <td style={estiloCelda}>{formatearFecha(cliente.fechaVencimiento)}</td>
                <td style={estiloCelda}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontWeight: 'bold',
                      color: cliente.estado === 'VIGENTE' ? '#1b5e20' : '#b71c1c',
                      backgroundColor: cliente.estado === 'VIGENTE' ? '#e8f5e9' : '#ffebee',
                    }}
                  >
                    {cliente.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ClientesLista;
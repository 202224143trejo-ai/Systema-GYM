import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/api.js';
import Mensaje from '../components/Mensaje.jsx';
import BotonEliminar from '../components/BotonEliminar.jsx';

// T-29: detalle de un cliente (GET /api/clientes/:id)
// Muestra sus datos, el estado de la membresía, los días restantes y quién lo registró.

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

// Muestra el monto como dinero: 500 → $500.00
function formatearMonto(monto) {
  if (monto === undefined || monto === null) return '-';
  return Number(monto).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

// Texto de "Registrado por": nombre y rol del usuario, o "No disponible" si ya no existe (CL-16)
function textoRegistradoPor(registradoPor) {
  if (!registradoPor || !registradoPor.nombre) return 'No disponible';
  return `${registradoPor.nombre} (${registradoPor.rol})`;
}

const estiloEtiqueta = { padding: '8px 12px', borderBottom: '1px solid #ddd', fontWeight: 'bold', width: 180 };
const estiloValor = { padding: '8px 12px', borderBottom: '1px solid #ddd' };

function ClienteDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cliente, setCliente] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Al abrir la página (o si cambia el id) se pide el cliente a GET /api/clientes/:id
  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      setError(null);
      try {
        const { data } = await api.get(`/clientes/${id}`);
        setCliente(data);
      } catch (err) {
        // Por ejemplo "Cliente no encontrado" (404) o "Id no válido" (400)
        setCliente(null);
        setError(err);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [id]);

  if (cargando) {
    return <p>Cargando cliente...</p>;
  }

  // Si hubo error, se muestra el mensaje de la API y el enlace para regresar
  if (error || !cliente) {
    return (
      <div style={{ maxWidth: 560, textAlign: 'left' }}>
        <h2>Detalle del cliente</h2>
        <Mensaje error={error} texto={!error ? 'Cliente no encontrado' : undefined} />
        <Link to="/clientes">← Volver a la lista</Link>
      </div>
    );
  }

  const vigente = cliente.estado === 'VIGENTE';

  return (
    <div style={{ maxWidth: 560, textAlign: 'left' }}>
      <h2>{cliente.nombre}</h2>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
        <tbody>
          <tr>
            <td style={estiloEtiqueta}>Teléfono</td>
            <td style={estiloValor}>{cliente.telefono}</td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Correo</td>
            <td style={estiloValor}>{cliente.correo || '-'}</td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Plan</td>
            <td style={estiloValor}>{cliente.plan}</td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Monto</td>
            <td style={estiloValor}>{formatearMonto(cliente.monto)}</td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Fecha de inicio</td>
            <td style={estiloValor}>{formatearFecha(cliente.fechaInicio)}</td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Vencimiento</td>
            <td style={estiloValor}>{formatearFecha(cliente.fechaVencimiento)}</td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Estado</td>
            <td style={estiloValor}>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: 4,
                  fontWeight: 'bold',
                  color: vigente ? '#1b5e20' : '#b71c1c',
                  backgroundColor: vigente ? '#e8f5e9' : '#ffebee',
                }}
              >
                {cliente.estado}
              </span>
            </td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Días restantes</td>
            <td style={estiloValor}>{cliente.diasRestantes}</td>
          </tr>
          <tr>
            <td style={estiloEtiqueta}>Registrado por</td>
            <td style={estiloValor}>{textoRegistradoPor(cliente.registradoPor)}</td>
          </tr>
        </tbody>
      </table>

      {/* T-30: acciones del cliente */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 16 }}>
        <Link to={`/clientes/${cliente._id}/editar`} style={{ padding: '6px 12px' }}>Editar</Link>
        {/* Si se elimina, regresa a la lista */}
        <BotonEliminar id={cliente._id} nombre={cliente.nombre} onEliminado={() => navigate('/clientes')} />
      </div>

      <Link to="/clientes">← Volver a la lista</Link>
    </div>
  );
}

export default ClienteDetalle;
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/api.js';
import Mensaje from '../components/Mensaje.jsx';

// T-27: formulario para CREAR un cliente (POST /api/clientes)        → ruta /clientes/nuevo
// T-28: formulario para EDITAR un cliente (GET y PUT /api/clientes/:id) → ruta /clientes/:id/editar
// La fecha de vencimiento NO se captura: la calcula el backend según el plan (RN-02).

// Fecha de hoy en formato AAAA-MM-DD para el campo de fecha
const hoy = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
};

// Muestra una fecha sin que la zona horaria cambie el día
const formatearFecha = (fecha) =>
  new Date(fecha).toLocaleDateString('es-MX', { timeZone: 'UTC' });

// Convierte la fecha que regresa la API ("2026-12-01T00:00:00.000Z") al formato del campo ("2026-12-01")
const fechaParaCampo = (fecha) => (fecha ? String(fecha).slice(0, 10) : '');

function ClienteForm() {
  const navigate = useNavigate();
  const { id } = useParams(); // si hay id en la ruta, el formulario está en modo EDITAR
  const esEditar = Boolean(id);

  const [form, setForm] = useState({
    nombre: '',
    telefono: '',
    correo: '',
    plan: 'mensual',
    monto: '',
    fechaInicio: hoy(),
  });
  const [error, setError] = useState(null);
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(esEditar);
  const [noEncontrado, setNoEncontrado] = useState(false);

  // T-28: en modo editar, al abrir la página se cargan los datos con GET /api/clientes/:id
  useEffect(() => {
    if (!esEditar) return;

    const cargar = async () => {
      try {
        const { data } = await api.get(`/clientes/${id}`);
        setForm({
          nombre: data.nombre || '',
          telefono: data.telefono || '',
          correo: data.correo || '',
          plan: data.plan || 'mensual',
          monto: data.monto !== undefined ? String(data.monto) : '',
          fechaInicio: fechaParaCampo(data.fechaInicio),
        });
      } catch (err) {
        // Por ejemplo "Cliente no encontrado" (404) o "Id no válido" (400)
        setError(err);
        setNoEncontrado(true);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [esEditar, id]);

  // Actualiza el campo que se está escribiendo
  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Envía los datos: POST /api/clientes (crear) o PUT /api/clientes/:id (editar)
  const enviar = async (e) => {
    e.preventDefault();
    setError(null);
    setExito('');
    setEnviando(true);

    // Se arma el cuerpo: el monto va como número
    const datos = {
      nombre: form.nombre,
      telefono: form.telefono,
      plan: form.plan,
      monto: form.monto === '' ? undefined : Number(form.monto),
      fechaInicio: form.fechaInicio,
    };
    // Al crear, el correo solo se manda si se escribió; al editar se manda siempre para poder borrarlo
    if (esEditar || form.correo.trim() !== '') {
      datos.correo = form.correo;
    }

    try {
      const { data } = esEditar
        ? await api.put(`/clientes/${id}`, datos)
        : await api.post('/clientes', datos);

      const textoBase = esEditar ? 'Cliente actualizado correctamente' : 'Cliente registrado correctamente';
      const vence = formatearFecha(data.cliente.fechaVencimiento);
      setExito(`${data.mensaje || textoBase}. Vence el ${vence}.`);
      // Después de mostrar el mensaje, regresa a la lista de clientes
      setTimeout(() => navigate('/clientes'), 2000);
    } catch (err) {
      // Muestra el mensaje que regresa la API (por ejemplo "El teléfono ya está registrado")
      setError(err);
      setEnviando(false);
    }
  };

  const estiloCampo = { display: 'block', width: '100%', padding: 8, marginTop: 4, marginBottom: 12, boxSizing: 'border-box' };

  if (cargando) {
    return <p>Cargando cliente...</p>;
  }

  // Si el cliente no existe, solo se muestra el mensaje y el enlace para volver
  if (noEncontrado) {
    return (
      <div style={{ maxWidth: 480, textAlign: 'left' }}>
        <h2>Editar cliente</h2>
        <Mensaje error={error} />
        <Link to="/clientes">← Volver a la lista</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, textAlign: 'left' }}>
      <h2>{esEditar ? 'Editar cliente' : 'Nuevo cliente'}</h2>

      <form onSubmit={enviar}>
        <label>
          Nombre
          <input type="text" name="nombre" value={form.nombre} onChange={cambiar} style={estiloCampo} />
        </label>

        <label>
          Teléfono (10 dígitos)
          <input type="tel" name="telefono" value={form.telefono} onChange={cambiar} maxLength={10} style={estiloCampo} />
        </label>

        <label>
          Correo (opcional)
          <input type="email" name="correo" value={form.correo} onChange={cambiar} style={estiloCampo} />
        </label>

        <label>
          Plan
          <select name="plan" value={form.plan} onChange={cambiar} style={estiloCampo}>
            <option value="visita">Visita (1 día)</option>
            <option value="semanal">Semanal (7 días)</option>
            <option value="mensual">Mensual (30 días)</option>
            <option value="anual">Anual (365 días)</option>
          </select>
        </label>

        <label>
          Monto
          <input type="number" name="monto" value={form.monto} onChange={cambiar} min="0.01" step="0.01" style={estiloCampo} />
        </label>

        <label>
          Fecha de inicio
          <input type="date" name="fechaInicio" value={form.fechaInicio} onChange={cambiar} style={estiloCampo} />
        </label>

        <button type="submit" disabled={enviando} style={{ padding: '8px 16px' }}>
          {enviando ? 'Guardando...' : esEditar ? 'Guardar cambios' : 'Guardar cliente'}
        </button>{' '}
        <Link to="/clientes">Cancelar</Link>
      </form>

      <Mensaje error={error} />
      <Mensaje tipo="exito" texto={exito} />
    </div>
  );
}

export default ClienteForm;
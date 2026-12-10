import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api.js';
import Mensaje from '../components/Mensaje.jsx';

// T-27: formulario para CREAR un cliente (POST /api/clientes)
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

function ClienteForm() {
  const navigate = useNavigate();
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

  // Actualiza el campo que se está escribiendo
  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Envía los datos a POST /api/clientes
  const enviar = async (e) => {
    e.preventDefault();
    setError(null);
    setExito('');
    setEnviando(true);

    // Se arma el cuerpo: el monto va como número y el correo solo si se escribió
    const datos = {
      nombre: form.nombre,
      telefono: form.telefono,
      plan: form.plan,
      monto: form.monto === '' ? undefined : Number(form.monto),
      fechaInicio: form.fechaInicio,
    };
    if (form.correo.trim() !== '') {
      datos.correo = form.correo;
    }

    try {
      const { data } = await api.post('/clientes', datos);
      const vence = formatearFecha(data.cliente.fechaVencimiento);
      setExito(`${data.mensaje || 'Cliente registrado correctamente'}. Vence el ${vence}.`);
      // Después de mostrar el mensaje, regresa a la lista de clientes
      setTimeout(() => navigate('/clientes'), 2000);
    } catch (err) {
      // Muestra el mensaje que regresa la API (por ejemplo "El teléfono ya está registrado")
      setError(err);
      setEnviando(false);
    }
  };

  const estiloCampo = { display: 'block', width: '100%', padding: 8, marginTop: 4, marginBottom: 12, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 480, textAlign: 'left' }}>
      <h2>Nuevo cliente</h2>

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
          {enviando ? 'Guardando...' : 'Guardar cliente'}
        </button>{' '}
        <Link to="/clientes">Cancelar</Link>
      </form>

      <Mensaje error={error} />
      <Mensaje tipo="exito" texto={exito} />
    </div>
  );
}

export default ClienteForm;
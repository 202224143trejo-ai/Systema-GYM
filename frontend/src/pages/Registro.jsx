import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api.js';
import Mensaje from '../components/Mensaje.jsx';

function Registro() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', correo: '', password: '' });
  const [error, setError] = useState(null);
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Actualiza el campo que se está escribiendo
  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Envía los datos a POST /api/auth/register
  const enviar = async (e) => {
    e.preventDefault();
    setError(null);
    setExito('');
    setEnviando(true);
    try {
      const { data } = await api.post('/auth/register', form);
      setExito(data.mensaje || 'Usuario registrado correctamente');
      // Después de mostrar el mensaje, se manda al login
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      // Muestra el mensaje que regresa la API (por ejemplo "El correo ya está registrado")
      setError(err);
      setEnviando(false);
    }
  };

  const estiloCampo = { display: 'block', width: '100%', padding: 8, marginTop: 4, marginBottom: 12, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', padding: 24, fontFamily: 'sans-serif', textAlign: 'left' }}>
      <h1>Crear cuenta</h1>

      <form onSubmit={enviar}>
        <label>
          Nombre
          <input type="text" name="nombre" value={form.nombre} onChange={cambiar} style={estiloCampo} />
        </label>

        <label>
          Correo
          <input type="email" name="correo" value={form.correo} onChange={cambiar} style={estiloCampo} />
        </label>

        <label>
          Contraseña
          <input type="password" name="password" value={form.password} onChange={cambiar} style={estiloCampo} />
        </label>

        <button type="submit" disabled={enviando} style={{ padding: '8px 16px' }}>
          {enviando ? 'Registrando...' : 'Registrarme'}
        </button>
      </form>

      <Mensaje error={error} />
      <Mensaje tipo="exito" texto={exito} />

      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </div>
  );
}

export default Registro;
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Mensaje from '../components/Mensaje.jsx';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ correo: '', password: '' });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Actualiza el campo que se está escribiendo
  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Envía los datos a POST /api/auth/login
  const enviar = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const { data } = await api.post('/auth/login', form);
      // Guarda la sesión (token y usuario) con AuthContext
      login(data.token, data.usuario);
      // Con datos correctos entra a la lista de clientes
      navigate('/clientes');
    } catch (err) {
      // Con datos incorrectos muestra el mensaje de la API ("Credenciales incorrectas")
      setError(err);
      setEnviando(false);
    }
  };

  const estiloCampo = { display: 'block', width: '100%', padding: 8, marginTop: 4, marginBottom: 12, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', padding: 24, fontFamily: 'sans-serif', textAlign: 'left' }}>
      <h1>Iniciar sesión</h1>

      <form onSubmit={enviar}>
        <label>
          Correo
          <input type="email" name="correo" value={form.correo} onChange={cambiar} style={estiloCampo} />
        </label>

        <label>
          Contraseña
          <input type="password" name="password" value={form.password} onChange={cambiar} style={estiloCampo} />
        </label>

        <button type="submit" disabled={enviando} style={{ padding: '8px 16px' }}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <Mensaje error={error} />

      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </div>
  );
}

export default Login;
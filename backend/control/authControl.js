const authService = require('../services/authService');

// T-10: controlador de autenticación
// Recibe la petición, llama al servicio y responde con el código HTTP correcto.
// Si el servicio lanza un error, Express 5 lo manda solo a manejoErrores.js.

// POST /api/auth/register
const registrar = async (req, res) => {
  const usuario = await authService.registrar(req.body || {});
  res.status(201).json({
    mensaje: 'Usuario registrado correctamente',
    usuario,
  });
};

// POST /api/auth/login
const login = async (req, res) => {
  const resultado = await authService.login(req.body || {});
  res.status(200).json(resultado);
};

module.exports = { registrar, login };
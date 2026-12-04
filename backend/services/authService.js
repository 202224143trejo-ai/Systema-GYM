const bcrypt = require('bcrypt');
const Usuario = require('../modelo/Usuario');

// Crea un error con código HTTP para que lo responda manejoErrores.js
const crearError = (mensaje, status) => {
  const error = new Error(mensaje);
  error.status = status;
  return error;
};

// T-08: registrar un usuario nuevo
// Recibe nombre, correo y password. Cualquier "rol" que se envíe se ignora.
const registrar = async ({ nombre, correo, password }) => {
  // 1. Revisar la contraseña ANTES del hash (mínimo 6 caracteres)
  if (typeof password !== 'string' || password.length === 0) {
    throw crearError('La contraseña es obligatoria', 400);
  }
  if (password.length < 6) {
    throw crearError('La contraseña debe tener al menos 6 caracteres', 400);
  }

  // 2. Revisar que el correo no esté registrado
  if (typeof correo === 'string' && correo.trim() !== '') {
    const existe = await Usuario.findOne({ correo: correo.trim().toLowerCase() });
    if (existe) {
      throw crearError('El correo ya está registrado', 400);
    }
  }

  // 3. Hacer el hash de la contraseña con bcrypt (10 rondas)
  const passwordHash = await bcrypt.hash(password, 10);

  // 4. Guardar el usuario con el rol forzado a "recepcionista"
  const usuario = await Usuario.create({
    nombre,
    correo,
    password: passwordHash,
    rol: 'recepcionista',
  });

  // 5. Regresar el usuario sin el password
  const usuarioSinPassword = usuario.toObject();
  delete usuarioSinPassword.password;
  return usuarioSinPassword;
};

module.exports = { registrar };
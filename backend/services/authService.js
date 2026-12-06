const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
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

// T-09: iniciar sesión
// Recibe correo y password. Si son correctos, regresa el token y los datos del usuario.
const login = async ({ correo, password }) => {
  // 1. Revisar que lleguen el correo y la contraseña
  if (typeof correo !== 'string' || correo.trim() === '' ||
      typeof password !== 'string' || password === '') {
    throw crearError('El correo y la contraseña son obligatorios', 400);
  }

  // 2. Buscar el usuario por correo, pidiendo también el password (tiene select: false)
  const usuario = await Usuario.findOne({ correo: correo.trim().toLowerCase() }).select('+password');

  // 3. Comparar la contraseña escrita con el hash guardado
  //    Si el correo no existe o la contraseña no coincide, el mensaje es el mismo
  const passwordCorrecto = usuario ? await bcrypt.compare(password, usuario.password) : false;
  if (!passwordCorrecto) {
    throw crearError('Credenciales incorrectas', 401);
  }

  // 4. Firmar el token con el id y el rol del usuario
  const token = jwt.sign(
    { id: usuario._id, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  // 5. Regresar el token y los datos del usuario (sin password)
  return {
    token,
    usuario: {
      id: usuario._id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    },
  };
};

module.exports = { registrar, login };
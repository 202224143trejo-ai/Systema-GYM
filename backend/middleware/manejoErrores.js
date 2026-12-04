// Middleware de manejo de errores (T-17)
// Va registrado al FINAL de app.js, después de todas las rutas.
// Todas las respuestas de error tienen el formato { "mensaje": "..." }

const manejoErrores = (err, req, res, next) => {
  // 1. Errores de validación de Mongoose (campos vacíos, formato, enum, min)
  if (err.name === 'ValidationError') {
    const primerError = Object.values(err.errors)[0];
    // Si el error es de tipo (por ejemplo, una fecha inválida), damos un mensaje claro
    if (primerError.name === 'CastError') {
      return res.status(400).json({ mensaje: `El campo ${primerError.path} no tiene un formato válido` });
    }
    return res.status(400).json({ mensaje: primerError.message });
  }

  // 2. Dato duplicado (índice unique): correo o teléfono
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0];
    const mensajes = {
      correo: 'El correo ya está registrado',
      telefono: 'El teléfono ya está registrado',
    };
    return res.status(400).json({ mensaje: mensajes[campo] || 'El dato ya está registrado' });
  }

  // 3. Id con formato inválido (no es un ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ mensaje: 'Id no válido' });
  }

  // 4. JSON mal escrito en el cuerpo de la petición
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }

  // 5. Errores lanzados por los servicios con un status (400, 401, 403, 404)
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ mensaje: err.message });
  }

  // 6. Cualquier otro error: no se muestran detalles internos (CL-17)
  console.error(err);
  return res.status(500).json({ mensaje: 'Error del servidor' });
};

module.exports = manejoErrores;
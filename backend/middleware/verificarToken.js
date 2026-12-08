const jwt = require('jsonwebtoken');

// T-11: middleware que protege las rutas
// Revisa el header "Authorization: Bearer <token>" con jwt.verify (NUNCA jwt.decode).
// Si el token es válido, guarda { id, rol } en req.usuario y deja continuar.
const verificarToken = (req, res, next) => {
  // 1. Revisar que exista el header y que empiece con "Bearer "
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Token no proporcionado' });
  }

  // 2. Sacar el token (lo que va después de "Bearer ")
  const token = header.split(' ')[1];

  try {
    // 3. jwt.verify comprueba la FIRMA y la EXPIRACIÓN del token
    const datos = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Guardar el id y el rol del usuario para las siguientes capas
    req.usuario = { id: datos.id, rol: datos.rol };
    next();
  } catch (error) {
    // 5. Primero se revisa si el token ya expiró
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ mensaje: 'Token expirado' });
    }
    // 6. Cualquier otro problema: firma alterada o token mal formado
    return res.status(401).json({ mensaje: 'Token inválido' });
  }
};

module.exports = verificarToken;
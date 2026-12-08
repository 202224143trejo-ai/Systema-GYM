// T-12: middleware que solo deja continuar al administrador
// Va DESPUÉS de verificarToken, porque usa req.usuario que ese middleware guarda.
const esAdmin = (req, res, next) => {
  // Si no hay usuario o su rol no es "admin", se responde 403 (CL-14)
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'No tienes permiso para esta acción' });
  }

  // Es admin: puede continuar
  next();
};

module.exports = esAdmin;
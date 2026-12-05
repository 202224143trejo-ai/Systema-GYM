const Cliente = require('../modelo/Cliente');

// Crea un error con código HTTP para que lo responda manejoErrores.js
const crearError = (mensaje, status) => {
  const error = new Error(mensaje);
  error.status = status;
  return error;
};

// Días que dura cada plan (spec.md, RN-02)
const DIAS_POR_PLAN = {
  visita: 1,
  semanal: 7,
  mensual: 30,
  anual: 365,
};

// T-14: calcula la fecha de vencimiento = fecha de inicio + días del plan
// Ejemplo: plan "mensual" con inicio 2026-12-01 → vence 2026-12-31
// Si el plan o la fecha no son válidos regresa undefined, y el modelo Cliente
// responde el error correcto ("Plan no válido", "La fecha de inicio es obligatoria", etc.)
const calcularVencimiento = (fechaInicio, plan) => {
  const dias = DIAS_POR_PLAN[plan];
  if (!dias || !fechaInicio) return undefined;

  const fecha = new Date(fechaInicio);
  if (isNaN(fecha.getTime())) return undefined;

  // Se suma en UTC para que la zona horaria no mueva el día (plan.md, riesgo R-04)
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha;
};

// T-14: crear un cliente nuevo
// datos: lo que llega en el cuerpo de la petición (req.body)
// usuarioId: el id del usuario del token (req.usuario.id)
// Si en el cuerpo vienen "fechaVencimiento" o "registradoPor", se ignoran
const crear = async (datos, usuarioId) => {
  const { nombre, telefono, correo, plan, monto, fechaInicio } = datos;

  // 1. Revisar que el teléfono no esté registrado (CL-09)
  if (typeof telefono === 'string' && telefono.trim() !== '') {
    const existe = await Cliente.findOne({ telefono: telefono.trim() });
    if (existe) {
      throw crearError('El teléfono ya está registrado', 400);
    }
  }

  // 2. Guardar el cliente con el vencimiento calculado y el usuario del token
  const cliente = await Cliente.create({
    nombre,
    telefono,
    correo,
    plan,
    monto,
    fechaInicio,
    fechaVencimiento: calcularVencimiento(fechaInicio, plan),
    registradoPor: usuarioId,
  });

  return cliente;
};

module.exports = { calcularVencimiento, crear };
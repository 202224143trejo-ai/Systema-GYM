const mongoose = require('mongoose');

// Modelo Cliente (colección "clientes")
// Campos y validaciones según plan.md, sección 5
const clienteSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      unique: true,
      trim: true,
      match: [/^\d{10}$/, 'El teléfono debe tener 10 dígitos'],
    },
    correo: {
      type: String, // opcional
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'El correo no tiene un formato válido'],
    },
    plan: {
      type: String,
      required: [true, 'El plan es obligatorio'],
      enum: {
        values: ['visita', 'semanal', 'mensual', 'anual'],
        message: 'Plan no válido',
      },
    },
    monto: {
      type: Number,
      required: [true, 'El monto es obligatorio'],
      min: [0.01, 'El monto debe ser mayor a 0'],
    },
    fechaInicio: {
      type: Date,
      required: [true, 'La fecha de inicio es obligatoria'],
    },
    fechaVencimiento: {
      type: Date, // la calcula clienteService, no viene del formulario
      required: [true, 'La fecha de vencimiento es obligatoria'],
    },
    registradoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario', // relación uno a muchos: un usuario registra muchos clientes
      required: [true, 'El usuario que registra es obligatorio'],
    },
  },
  {
    timestamps: true, // crea createdAt y updatedAt
    collection: 'clientes',
    toJSON: { virtuals: true }, // para que estado y diasRestantes salgan en la respuesta
    toObject: { virtuals: true },
  }
);

const UN_DIA = 24 * 60 * 60 * 1000;

// Días entre hoy y la fecha de vencimiento, comparando solo la fecha (sin hora)
// para evitar problemas de zona horaria (plan.md, riesgo R-04).
// Puede salir negativo si ya venció.
function diasHastaVencimiento(fechaVencimiento) {
  if (!fechaVencimiento) return null;

  const ahora = new Date();
  const hoy = Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());

  const venc = new Date(fechaVencimiento);
  const vence = Date.UTC(venc.getUTCFullYear(), venc.getUTCMonth(), venc.getUTCDate());

  return Math.round((vence - hoy) / UN_DIA);
}

// VIGENTE si vence hoy o después; VENCIDA si ya pasó (spec.md, RN-03 y CL-15)
clienteSchema.virtual('estado').get(function () {
  const dias = diasHastaVencimiento(this.fechaVencimiento);
  if (dias === null) return undefined;
  return dias >= 0 ? 'VIGENTE' : 'VENCIDA';
});

// Días que le quedan a la membresía; mínimo 0
clienteSchema.virtual('diasRestantes').get(function () {
  const dias = diasHastaVencimiento(this.fechaVencimiento);
  if (dias === null) return undefined;
  return Math.max(0, dias);
});

module.exports = mongoose.model('Cliente', clienteSchema);
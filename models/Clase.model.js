// models/Clase.model.js
// Cada documento es una clase del horario semanal (por ejemplo, Reformer el lunes a las 9:00).
const { Schema, model } = require("mongoose");

const claseSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    tipo: {
      type: String,
      enum: ["Reformer", "Mat", "Barre", "Prenatal"],
      required: true,
    },
    nivel: {
      type: String,
      enum: ["Inicial", "Intermedio", "Avanzado", "Todos"],
      default: "Todos",
    },
    descripcion: { type: String, trim: true },
    dia: {
      type: String,
      enum: ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
      required: true,
    },
    hora: { type: String, required: true }, // formato "09:00"
    duracion: { type: Number, default: 50 }, // en minutos
    instructora: { type: String, required: true },
    plazasTotales: { type: Number, required: true, min: 1 },
    plazasOcupadas: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
    // Para que plazasLibres salga en el JSON que recibe React
    toJSON: { virtuals: true },
  }
);

// Campo calculado: no se guarda en la base de datos, se calcula al pedirlo
claseSchema.virtual("plazasLibres").get(function () {
  return this.plazasTotales - this.plazasOcupadas;
});

// Exportamos el modelo (para el seed, que usa la conexión normal)
// y el esquema (para la API, que crea el modelo sobre la conexión de cada petición)
module.exports = model("Clase", claseSchema);
module.exports.claseSchema = claseSchema;
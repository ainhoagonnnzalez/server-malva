// models/Reserva.model.js
// Une a una usuaria con una clase del horario. El pago se hace en el centro.
const { Schema, model } = require("mongoose");

const reservaSchema = new Schema(
  {
    usuaria: { type: Schema.Types.ObjectId, ref: "Usuaria", required: true },
    clase: { type: Schema.Types.ObjectId, ref: "Clase", required: true },
  },
  { timestamps: true }
);

// La misma usuaria no puede reservar dos veces la misma clase
reservaSchema.index({ usuaria: 1, clase: 1 }, { unique: true });

module.exports = model("Reserva", reservaSchema);
module.exports.reservaSchema = reservaSchema;

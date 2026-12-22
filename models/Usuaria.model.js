// models/Usuaria.model.js
// Cada persona que se da de alta para poder reservar.
// Guardamos lo mínimo: nombre, email y la contraseña cifrada (nunca la contraseña tal cual).
const { Schema, model } = require("mongoose");

const usuariaSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 40 },
    email: {
      type: String,
      required: true,
      unique: true, // no puede haber dos cuentas con el mismo email
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email no válido"],
    },
    passwordCifrada: { type: String, required: true },
    // "admin" puede crear, editar y borrar clases. Se cambia a mano en Atlas.
    rol: { type: String, enum: ["alumna", "admin"], default: "alumna" },
  },
  {
    timestamps: true,
    // Al convertir a JSON (lo que recibe React) quitamos la contraseña cifrada
    toJSON: {
      transform(doc, datos) {
        delete datos.passwordCifrada;
        return datos;
      },
    },
  }
);

module.exports = model("Usuaria", usuariaSchema);
module.exports.usuariaSchema = usuariaSchema;

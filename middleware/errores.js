// middleware/errores.js
// Respuestas para rutas que no existen y para errores inesperados.

function noEncontrado(req, res) {
  res.status(404).json({ mensaje: "Esta ruta no existe" });
}

function manejarErrores(error, req, res, next) {
  console.error(error);

  // Datos que no cumplen el modelo (falta un campo, día que no existe...)
  if (error.name === "ValidationError") {
    return res.status(400).json({ mensaje: error.message });
  }

  // Un valor que tiene que ser único y ya existe (por ejemplo, el email)
  if (error.code === 11000) {
    return res.status(409).json({ mensaje: "Ese dato ya existe" });
  }

  // Un id con formato incorrecto en la URL
  if (error.name === "CastError") {
    return res.status(400).json({ mensaje: "Id no válido" });
  }

  res.status(500).json({ mensaje: "Error interno del servidor" });
}

module.exports = { noEncontrado, manejarErrores };
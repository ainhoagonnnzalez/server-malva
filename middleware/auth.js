// middleware/auth.js
// necesitaSesion: deja pasar solo si la petición trae un token válido
//   (cabecera "Authorization: Bearer <token>") y deja la usuaria en req.usuaria.
// soloAdmin: además, la usuaria tiene que tener rol "admin".
const { verificarToken } = require("../utils/token");

async function necesitaSesion(req, res, next) {
  try {
    const [tipo, token] = (req.headers.authorization || "").split(" ");
    const datos = tipo === "Bearer" && token ? await verificarToken(token) : null;
    if (!datos) return res.status(401).json({ mensaje: "Inicia sesión para continuar" });

    const usuaria = await req.Usuaria.findById(datos.id);
    if (!usuaria) return res.status(401).json({ mensaje: "Inicia sesión para continuar" });

    req.usuaria = usuaria;
    next();
  } catch (error) {
    next(error);
  }
}

function soloAdmin(req, res, next) {
  if (req.usuaria?.rol !== "admin") {
    return res.status(403).json({ mensaje: "No tienes permiso para hacer esto" });
  }
  next();
}

module.exports = { necesitaSesion, soloAdmin };

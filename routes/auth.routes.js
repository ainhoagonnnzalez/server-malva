// routes/auth.routes.js
// Todas empiezan por /api/auth
const router = require("express").Router();
const { cifrarPassword, comprobarPassword } = require("../utils/password");
const { crearToken } = require("../utils/token");
const { necesitaSesion } = require("../middleware/auth");

// Respuesta común al entrar o registrarse: el token y los datos públicos de la usuaria
async function respuestaConToken(usuaria) {
  const token = await crearToken({ id: usuaria._id.toString() });
  return { token, usuaria };
}

// POST /api/auth/registro  { nombre, email, password }
router.post("/registro", async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: "Rellena nombre, email y contraseña" });
    }
    if (password.length < 8) {
      return res.status(400).json({ mensaje: "La contraseña tiene que tener al menos 8 caracteres" });
    }

    const existe = await req.Usuaria.findOne({ email: email.toLowerCase().trim() });
    if (existe) return res.status(409).json({ mensaje: "Ya hay una cuenta con ese email" });

    const usuaria = await req.Usuaria.create({
      nombre,
      email,
      passwordCifrada: await cifrarPassword(password),
    });
    res.status(201).json(await respuestaConToken(usuaria));
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login  { email, password }
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const usuaria = email && (await req.Usuaria.findOne({ email: email.toLowerCase().trim() }));

    // Mismo mensaje si no existe el email o si la contraseña falla: no damos pistas
    if (!usuaria || !(await comprobarPassword(password || "", usuaria.passwordCifrada))) {
      return res.status(401).json({ mensaje: "Email o contraseña incorrectos" });
    }
    res.json(await respuestaConToken(usuaria));
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/yo  → quién soy (para recuperar la sesión al recargar la página)
router.get("/yo", necesitaSesion, (req, res) => {
  res.json(req.usuaria);
});

module.exports = router;

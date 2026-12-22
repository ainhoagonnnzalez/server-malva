// server.js
// Arranca la API en tu ordenador: npm run dev
require("dotenv").config(); // lee el archivo .env
const app = require("./app");

const PORT = process.env.PORT || 5005;

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});

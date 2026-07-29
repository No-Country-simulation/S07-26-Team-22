import emailRoutes from "./routes/email.routes";
import dotenv from "dotenv";
import express from "express";
import { prisma } from "./lib/prisma";

dotenv.config();

const app = express();

app.use(express.json());
app.use(emailRoutes);

app.get("/", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.send("Conectado a la base de datos ✅");
  } catch (error) {
    console.error("Error de conexión:", error);
    res.status(500).send("Error al conectar con la base de datos ❌");
  }
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

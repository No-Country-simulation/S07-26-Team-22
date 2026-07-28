import express from "express";
import emailRoutes from "./routes/email.routes";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());

app.use(emailRoutes);

app.get("/", (req, res) => {
  res.send("🚀 Email Service funcionando");
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

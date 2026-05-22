import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: "http://localhost:5176",
}));
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const routineSchema = {
  type: "object",
  properties: {
    titulo: { type: "string" },
    descripcion: { type: "string" },
    dias: {
      type: "array",
      items: {
        type: "object",
        properties: {
          dia: { type: "string" },
          enfoque: { type: "string" },
          ejercicios: {
            type: "array",
            items: {
              type: "object",
              properties: {
                nombre: { type: "string" },
                series: { type: "string" },
                repeticiones: { type: "string" },
                descanso: { type: "string" }
              },
              required: ["nombre", "series", "repeticiones", "descanso"],
              additionalProperties: false
            }
          }
        },
        required: ["dia", "enfoque", "ejercicios"],
        additionalProperties: false
      }
    }
  },
  required: ["titulo", "descripcion", "dias"],
  additionalProperties: false
};

app.get("/", (req, res) => {
  res.send("Backend de GymAI funcionando con Gemini");
});

app.post("/api/rutina", async (req, res) => {
  try {
    const { nombre, objetivo, nivel, dias, tiempo, equipo } = req.body;

    if (!objetivo || !nivel || !dias || !tiempo || !equipo) {
      return res.status(400).json({
        error: "Faltan datos obligatorios para generar la rutina"
      });
    }

    const prompt = `
Eres un entrenador personal experto.
Genera una rutina semanal de gym personalizada, segura y clara.

Datos del usuario:
- Nombre: ${nombre || "No proporcionado"}
- Objetivo: ${objetivo}
- Nivel: ${nivel}
- Días disponibles: ${dias}
- Tiempo por sesión: ${tiempo}
- Equipo disponible: ${equipo}

Instrucciones:
- Crea una rutina semanal adaptada al nivel y objetivo.
- Divide por días de entrenamiento.
- Para cada ejercicio incluye nombre, series, repeticiones y descanso.
- Devuelve solo el JSON solicitado, sin texto extra.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseFormat: {
          text: {
            mimeType: "application/json",
            schema: routineSchema
          }
        }
      }
    });

    const rutina = JSON.parse(response.text);
    return res.json(rutina);
  } catch (error) {
    console.error("Error generando rutina:", error);
    return res.status(500).json({
      error: "No se pudo generar la rutina"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
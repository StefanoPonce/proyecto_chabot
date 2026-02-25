import "dotenv/config";
import express, { request, response } from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/chat", async(req, res)=> {
    try {
        const {messages} = req.body;

        // Validación
        if (!Array.isArray(messages) || messages.length === 0){
            return res.status(400).json({
                error: "La variable debe ser un arreglo con al menos 1 mensaje."
            });
        }

        const safeMessage = messages.filter(m => m && typeof m.content === "string" && m.role == "string")
                                    .slice(-20) // Limitar el historial
                                    .map(m => ({role: m.role, content: m.content}));
        
        const response = await client.responses.create({
            model: process.env.OPENAI_MODEL || "gpt-4o-mini",
            input: [
                {
                    role: "system",
                    content: "Eres un agente amable y claro. Responde en español latino.",
                    ...safeMessage,
                }
            ]
        });

        return res.json({
            reply: response.output_text
        });
    } catch (error) {
        console.error(`Error en la petición: ${error}`);
        
        return res.status(500).json({
            error: "Error en la llamada a la API."
        });
    }
});

app.listen(PORT, () => {
    console.log(`Backend corriendo en el puerto: ${PORT}`);
});

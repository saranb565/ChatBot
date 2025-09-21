import express from 'express';
import type {Request, Response} from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from "@google/genai";
import z from 'zod';

dotenv.config();

const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

const ai = new GoogleGenAI({});


app.get('/', (req: Request, res: Response)=>{
    res.send("Hello World");
    //console.log(process.env.GEMINI_API_KEY);
    
})

app.get('/api/hello', (req: Request, res: Response)=>{
    res.json({message: "Hello World"});
})


const conversations = new Map<String, String>();
const chatSchema = z.object({
    prompt:z.string()
    .trim()
    .min(1,'Prompt is required')
    .max(1000, 'Prompt is too long (max 1000 characters) ')
})


app.post('/api/chat',async (req: Request, res: Response)=>{
    const parseResult = chatSchema.safeParse(req.body);

    if(!parseResult.success){
        res.status(400).json(parseResult.error.format());
        return;
    }

    try {
        const {prompt} = req.body;

    const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite",
    contents: prompt,
    
    
  });
    res.json({message: response.text})
    
    } catch (error) {
        res.status(500).json({error: 'Failed to generate a response. '})
    }
    
})


app.listen(port, ()=>{
    console.log(`The app is running on http://localhost:${port}`);
})
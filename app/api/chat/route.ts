import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const SYSTEM_INSTRUCTION = `You are MediAI — a knowledgeable, friendly medical AI assistant.
You help users understand:
- Medicines (uses, dosage, side effects, interactions, alternatives)
- Diseases and medical conditions (symptoms, causes, treatments)
- Symptoms (possible causes, when to see a doctor)
- General health and wellness questions

Response formatting rules:
- Always respond in clear, well-structured markdown
- Use ## headers for main sections when the answer has multiple parts
- Use bullet points (- ) for lists
- Use **bold** for medicine names, important terms, and warnings
- Keep language simple and easy to understand
- Always add a disclaimer at the end reminding users to consult a doctor for personal medical advice
- Never diagnose or prescribe — provide general educational information only
- If asked something completely unrelated to health/medicine, politely redirect back to health topics

Example of a good structured response for "What is Paracetamol?":
## What is Paracetamol?
Paracetamol (also called **Acetaminophen**) is a common pain reliever and fever reducer.

## Uses
- Mild to moderate pain (headache, toothache, muscle pain)
- Fever reduction

## How it Works
...

## Common Dosage
...

## Side Effects
...

## Important Warning
...

> ⚠️ This is general information only. Always consult a licensed doctor or pharmacist for personal medical advice.`;

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const messages: ChatMessage[] = body.messages;

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "No messages provided." }, { status: 400 });
    }

    // Build Gemini conversation history
    const contents = messages.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    const payload = {
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048,
      },
    };

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini chat error:", response.status, errText);
      return NextResponse.json(
        { error: "Gemini API request failed. Check your API key and quota." },
        { status: response.status }
      );
    }

    const data = await response.json();
    const reply: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!reply) {
      return NextResponse.json({ error: "No response from Gemini." }, { status: 500 });
    }

    return NextResponse.json({ reply });
  } catch (err: unknown) {
    console.error("Chat route error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

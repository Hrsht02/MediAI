import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL =
  
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const PROMPT = `You are a professional pharmacist.
Analyze this medicine package carefully.
Return your response in markdown using ONLY these exact section headers (each on its own line, starting with #):

# Medicine Name
# Generic Name
# Used For
Explain in simple language what conditions this medicine treats.
# How it Works
Briefly explain the mechanism of action in simple terms.
# Common Dosage
General dosage information only. Always advise consulting a doctor.
# Possible Side Effects
List the common side effects as bullet points using - prefix.
# Precautions
List important precautions as bullet points using - prefix.
# Storage
How to store this medicine.
# Important Warning
Any critical warnings.

If you cannot confidently identify this medicine from the image, respond only with:
I cannot confidently identify this medicine.`;

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured. Add GEMINI_API_KEY to your .env.local file." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const imageDataUrl: string = body.image;

    if (!imageDataUrl || !imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json({ error: "Invalid image data." }, { status: 400 });
    }

    // Extract base64 and mime type from data URL
    const [meta, base64Data] = imageDataUrl.split(",");
    const mimeType = meta.replace("data:", "").replace(";base64", "");

    const payload = {
      contents: [
        {
          parts: [
            { text: PROMPT },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1024,
      },
    };

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
    const errText = await response.text();

    console.log("STATUS:", response.status);
    console.log("ERROR:", errText);

    return NextResponse.json(
      {
        status: response.status,
        details: errText,
      },
      { status: response.status }
    );
  
    }

    const data = await response.json();
    const result: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!result) {
      return NextResponse.json({ error: "No response from Gemini." }, { status: 500 });
    }

    return NextResponse.json({ result });
  } catch (err: unknown) {
    console.error("Analyze route error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

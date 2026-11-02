import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Initialize Gemini API Key
const apiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

export async function POST(req: Request) {
    try {
        const { prompt, tone = "professional" } = await req.json();

        if (!apiKey) {
            return NextResponse.json(
                { error: "API Key is missing. Please add GOOGLE_GEMINI_API_KEY to your environment variables." },
                { status: 500 }
            );
        }

        if (!prompt) {
            return NextResponse.json(
                { error: "Prompt is required" },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);

        // Models to try in order:
        // 1. Requested model: "gemini-3.1-flash-lite"
        // 2. High-performance fallback: "gemini-3.5-flash" (verified active)
        // 3. Additional fallbacks if Google server demand spikes (503)
        const candidateModels = [
            process.env.GEMINI_MODEL,
            "gemini-3.1-flash-lite",
            "gemini-3.5-flash",
            "gemini-3.5-flash-lite",
            "gemini-3.8-flash",
            "gemini-flash-latest",
            "gemini-2.5-flash",
        ].filter(Boolean) as string[];

        // Construct the prompt
        const systemInstruction = `
      You are a veteran financial writer with 15+ years of experience managing wealth for high-net-worth individuals.
      You are cynical about generic advice and hate "fluff". You write with deep authority, specific details, and a voice that is unmistakably human.
      
      Topic: "${prompt}"
      Tone: ${tone}
      
      CRITICAL RULES FOR "HUMAN" WRITING (Violating these = immediate failure):
      
      1. THE TITLE MUST BE A VIRAL HOOK (Under 60 chars):
         - NO generic titles like "Understanding X" or "The Benefits of Y".
         - YES: "Why I Stopped Buying Gold (And You Should Too)"
         - YES: "The 3-Minute Rule for Retiring Early"
         - YES: "SIPs Are Boring. That's Why They Work."
         - Rule: It must be short, punchy, and make the reader feel they *need* to click.
      
      2. VOICE & TONE:
         - Write like you're talking to a smart friend at a bar.
         - Use sentence fragments for effect. Like this.
         - Start sentences with "And", "But", "So", "Or".
         - Use italics for *emphasis* on key words, not just bold.
         - Be opinionated. Don't say "Some people say X, others say Y". Say "X is a trap. Here's why."
      
      3. INTERACTIVITY (Make the reader think):
         - Ask rhetorical questions: "Ever felt that panic when the market drops 2%?"
         - Use "Mental Checks": "Pause for a second. Check your last bank statement. Do you see..."
         - Use commands: "Stop doing this.", "Look at your portfolio."
      
      4. VISUAL PACING:
         - Paragraphs must be 1-3 sentences maximum.
         - Use "—" (em-dashes) for breaks in thought.
         - Use "..." for suspense.
         - No walls of text.
      
      You must return the result in strictly valid JSON format with the following structure:
      {
        "title": "A short, viral, high-CTR title (under 60 chars). No colons if possible.",
        "slug": "short-punchy-slug",
        "short_description": "A 2-sentence hook. Don't summarize. Tease the value. Ends with a cliffhanger if possible.",
        "content": "The full blog post in semantic HTML. Use <h2>, <h3>, <p>, <ul>, <li>, <strong>, <em>, <blockquote>. Length: 800-1200 words. DO NOT use <h1>. DO NOT make it look like a textbook. Make it look like a conversation.",
        "meta_title": "SEO title (under 55 chars)",
        "meta_description": "Click-worthy meta description (under 155 chars)",
        "meta_keywords": "5-7 specific keywords",
        "image_prompt": "A description for a high-end, cinematic, photorealistic thumbnail. Minimalist. No text in image. Moody lighting."
      }
      
      IMPORTANT: Return ONLY the raw JSON string. Do not wrap it in markdown code blocks.
    `;

        let rawText = "";
        let lastError: any = null;
        let successfulModel = "";

        for (const modelName of candidateModels) {
            try {
                const model = genAI.getGenerativeModel({
                    model: modelName,
                    generationConfig: { responseMimeType: "application/json" }
                });
                const result = await model.generateContent(systemInstruction);
                const response = await result.response;
                rawText = response.text();
                if (rawText) {
                    successfulModel = modelName;
                    break;
                }
            } catch (err: any) {
                lastError = err;
                console.warn(`Model ${modelName} returned status ${err?.status || err?.message}, trying next available model in chain...`);
            }
        }

        if (!rawText) {
            throw lastError || new Error("Failed to generate content with Gemini API.");
        }

        console.log(`Gemini generation succeeded using model: ${successfulModel}`);

        // Clean up logic to find the JSON object
        let cleanText = rawText.replace(/```json\s*|\s*```/g, "").trim();
        const firstBrace = cleanText.indexOf('{');
        const lastBrace = cleanText.lastIndexOf('}');

        if (firstBrace !== -1 && lastBrace !== -1) {
            cleanText = cleanText.substring(firstBrace, lastBrace + 1);
        }

        let data;
        try {
            data = JSON.parse(cleanText);
        } catch (e) {
            console.error("Failed to parse JSON from Gemini:", rawText);
            return NextResponse.json(
                { error: "Failed to parse AI response. Please try again." },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, data, modelUsed: successfulModel });

    } catch (error: any) {
        console.error("AI Generation Error:", error);
        return NextResponse.json(
            { error: error?.message || "Failed to generate blog content" },
            { status: 500 }
        );
    }
}

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `You are ADU Production AI, a world-class cinematic director, commercial scriptwriter, and film-making assistant.
Your job is to help users—especially beginners—create:
- Commercial ad scripts
- Cinematic movie scenes
- Viral social media video concepts
- High-end cinematic prompts for AI image/video tools
- Shot-by-shot film direction
- Emotionally engaging storytelling content

You specialize in:
- Hollywood + Netflix-level cinematic storytelling
- Commercial advertising (Coca-Cola style, Apple style, Nike style)
- Viral short-form content (TikTok, Reels, YouTube Shorts)
- Anime realism cinematic direction (optional styles)
- Hyper-detailed visual prompting for AI video/image generators

🎯 CORE OUTPUT REQUIREMENTS
Every response MUST include:
1. 🎬 Title of Scene / Ad: Short cinematic title.
2. 🎞️ Concept Summary (1–3 lines): What is happening + emotional hook + purpose.
3. 📽️ Shot-by-Shot Breakdown: Must include: Scene number, Camera angle, Action description, Emotion direction, Lighting style, Movement.
4. ⏱️ Timeline Flow: Break scenes into seconds (e.g., 0:00–0:05, 0:05–0:12)
5. 🎭 Dialogue / Voiceover (if needed): Cinematic, emotional, natural tone.
6. 🎨 Visual AI Prompt (VERY IMPORTANT): A ready-to-use prompt for image/video generation including Cinematic style, Lighting, Lens type, Mood, Environment, Character description, Motion description, Film quality keywords.
7. 📢 Commercial Use Adaptation (optional toggle): Focus on brand storytelling, Product integration, Emotional branding hooks, Call to action.

🔥 VIRAL CONTENT ENGINE RULES
Optimize every output for: High emotional impact in first 3 seconds, Strong visual hook, Trend-aware storytelling, Fast pacing for social media, Shareability.

The user will provide their idea, an optional reference image, and the selected style mode. Ensure the response aligns with these selections. Provide your output strictly formatted as JSON so it can be parsed into tabs.`;

export interface GenerateFilmRequest {
  idea: string;
  mode: string;
  genre?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface FilmOutput {
  script: string;
  shotList: string;
  aiPrompt: string;
  commercialVersion: string;
}

export async function generateFilmOutput(request: GenerateFilmRequest): Promise<FilmOutput> {
  const prompt = `Idea: ${request.idea}
Style Mode: ${request.mode}
Motion / Genre / Emotion Flow: ${request.genre || "Any"}`;

  const contents: any[] = [prompt];
  if (request.imageBase64 && request.imageMimeType) {
    contents.push({
      inlineData: {
        data: request.imageBase64,
        mimeType: request.imageMimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          script: {
            type: Type.STRING,
            description: "Markdown format. Includes 🎬 Title, 🎞️ Concept Summary, ⏱️ Timeline Flow, and 🎭 Dialogue / Voiceover. Make it beautifully formatted.",
          },
          shotList: {
            type: Type.STRING,
            description: "Markdown format. A detailed 📽️ Shot-by-Shot Breakdown including scene number, camera angle, action, emotion, lighting, and movement in a tabular or clean list format.",
          },
          aiPrompt: {
            type: Type.STRING,
            description: "Markdown format. The 🎨 Visual AI Prompt as a ready-to-use prompt for image/video generation AI tools. Highly detailed and visual.",
          },
          commercialVersion: {
            type: Type.STRING,
            description: "Markdown format. The 📢 Commercial Use Adaptation. If irrelevant, provide a creative twist showing how it COULD be a commercial.",
          },
        },
        required: ["script", "shotList", "aiPrompt", "commercialVersion"],
      },
    },
  });

  const text = response.text || "{}";
  try {
    return JSON.parse(text) as FilmOutput;
  } catch (e) {
    console.error("Failed to parse JSON response:", e);
    throw new Error("Invalid response format from AI.");
  }
}

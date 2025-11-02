import { GoogleGenAI, Type } from "@google/genai";
import type { FormData, AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const traitSchema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "A score from 1 to 100 for this trait.",
    },
    summary: {
      type: Type.STRING,
      description: "A concise paragraph summarizing the individual's standing on this trait in a professional context.",
    },
    points: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A few bullet points highlighting specific behaviors or tendencies related to this trait.",
    },
  },
  required: ["score", "summary", "points"],
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    jobTitle: { type: Type.STRING },
    overallSummary: {
      type: Type.STRING,
      description: "A holistic summary of the user's professional personality based on the Big Five analysis.",
    },
    bigFiveTraits: {
      type: Type.OBJECT,
      properties: {
        openness: traitSchema,
        conscientiousness: traitSchema,
        extraversion: traitSchema,
        agreeableness: traitSchema,
        neuroticism: traitSchema,
      },
      required: ["openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"],
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of key professional strengths derived from their personality profile.",
    },
    growthAreas: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of potential areas for professional development.",
    },
  },
  required: ["name", "jobTitle", "overallSummary", "bigFiveTraits", "strengths", "growthAreas"],
};

export const analyzePersonality = async (formData: FormData): Promise<AnalysisResult> => {
  const { name, jobTitle, bio, linkedinUrl } = formData;

  const systemInstruction = `
    You are an expert organizational psychologist and career coach. Your task is to analyze a user's professional profile using the Big Five personality model (OCEAN: Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism).
    Based on the provided information (name, job title, bio, and LinkedIn URL), you will generate a detailed personality assessment.
    For each of the five traits, provide a score from 1-100. A high score in Neuroticism means low emotional stability.
    Provide an insightful summary and specific behavioral points for each trait.
    Also, generate an overall summary, a list of key strengths, and actionable areas for growth.
    Your analysis must be objective, constructive, and strictly professional.
    You MUST return the analysis in the specified JSON format.
  `;

  const userPrompt = `
    Please conduct a Big Five personality assessment for the following individual:
    - Name: ${name}
    - Job Title: ${jobTitle}
    - Bio/Experience: ${bio}
    - LinkedIn Profile: ${linkedinUrl}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.5,
      },
    });

    let jsonText = response.text.trim();
    
    // Defensively strip markdown code fences if the model wraps the JSON response
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.substring(7, jsonText.length - 3).trim();
    } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.substring(3, jsonText.length - 3).trim();
    }

    const result = JSON.parse(jsonText);
    
    // Ensure the result conforms to the expected structure
    if (result && result.bigFiveTraits) {
      return result as AnalysisResult;
    } else {
      throw new Error("Invalid response structure from API.");
    }

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze personality. The AI model could not process the request.");
  }
};
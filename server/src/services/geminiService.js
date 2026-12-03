import { GoogleGenAI, Type } from '@google/genai';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key' || apiKey.trim() === '') {
    const error = new Error(
      'GEMINI_API_KEY is not configured. Please add a valid GEMINI_API_KEY in server/.env to enable AI record scanning and nutrition guidance.'
    );
    error.statusCode = 503;
    error.code = 'GEMINI_NOT_CONFIGURED';
    throw error;
  }

  return new GoogleGenAI({ apiKey });
}

export function getConfiguredGeminiModel() {
  return process.env.GEMINI_MODEL || 'gemini-3.8-flash';
}

export function isGeminiConfigured() {
  const apiKey = process.env.GEMINI_API_KEY;
  return Boolean(apiKey && apiKey !== 'your_gemini_api_key' && apiKey.trim() !== '');
}

const recordExtractionSchema = {
  type: Type.OBJECT,
  properties: {
    documentSummary: {
      type: Type.STRING,
      description: 'Brief non-diagnostic description of the uploaded register/record page.',
    },
    records: {
      type: Type.ARRAY,
      description: 'List of all child growth/health records found on the page.',
      items: {
        type: Type.OBJECT,
        properties: {
          childName: { type: Type.STRING, nullable: true },
          dateOfBirth: {
            type: Type.STRING,
            nullable: true,
            description: 'ISO date YYYY-MM-DD if clearly written, otherwise null.',
          },
          age: {
            type: Type.STRING,
            nullable: true,
            description: 'Age as written in the record (e.g. "2 yrs 4 mos" or "18 months").',
          },
          gender: {
            type: Type.STRING,
            nullable: true,
            description: 'Male, Female, Other, or null if not written.',
          },
          measurementDate: {
            type: Type.STRING,
            nullable: true,
            description: 'ISO date YYYY-MM-DD if clearly written, otherwise null.',
          },
          weightKg: {
            type: Type.NUMBER,
            nullable: true,
            description: 'Weight in kilograms as a number, or null if unreadable/missing.',
          },
          heightCm: {
            type: Type.NUMBER,
            nullable: true,
            description: 'Height in centimeters as a number, or null if unreadable/missing.',
          },
          muacCm: {
            type: Type.NUMBER,
            nullable: true,
            description: 'Mid-Upper Arm Circumference in centimeters, or null if unreadable/missing.',
          },
          bloodGroup: { type: Type.STRING, nullable: true },
          otherVisibleInfo: {
            type: Type.STRING,
            nullable: true,
            description: 'Any other factual notes written on the register row.',
          },
          uncertainFields: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Names of fields that were partially smudged, ambiguous, or hard to read (e.g. "weightKg", "dateOfBirth").',
          },
        },
        required: ['uncertainFields'],
      },
    },
  },
  required: ['records'],
};

async function generateWithLowLatency(ai, params) {
  try {
    return await ai.models.generateContent({
      ...params,
      config: {
        ...params.config,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });
  } catch (err) {
    // Fallback if the configured model does not support thinkingConfig
    if (String(err?.message || '').toLowerCase().includes('thinking')) {
      return await ai.models.generateContent(params);
    }
    throw err;
  }
}

export async function analyzeRecordDocument({ buffer, mimeType }) {
  const ai = getGeminiClient();
  const model = getConfiguredGeminiModel();

  const prompt = `Transcribe handwritten/printed Indian Anganwadi child growth register entries into JSON.
Rules:
- Extract all children on the page.
- Never invent or guess missing/unreadable values; return null.
- Dates in YYYY-MM-DD when clear; otherwise null + add field to uncertainFields.
- Do not diagnose medical conditions.
- List any ambiguous/smudged field names in uncertainFields.`;

  const response = await generateWithLowLatency(ai, {
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType,
              data: buffer.toString('base64'),
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: recordExtractionSchema,
      temperature: 0.1,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned an empty response while analyzing the document.');
  }

  const parsed = JSON.parse(text);
  return {
    model,
    documentSummary: parsed.documentSummary || '',
    records: Array.isArray(parsed.records) ? parsed.records : [],
  };
}

const nutritionSchema = {
  type: Type.OBJECT,
  properties: {
    ageGroupLabel: { type: Type.STRING },
    breakfast: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          foods: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['title', 'description', 'foods'],
      },
    },
    lunch: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          foods: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['title', 'description', 'foods'],
      },
    },
    eveningSnacks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          foods: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['title', 'description', 'foods'],
      },
    },
    dinner: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          foods: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['title', 'description', 'foods'],
      },
    },
    localFoodsHighlight: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    generalGuidanceNote: { type: Type.STRING },
    professionalReferralNote: { type: Type.STRING },
  },
  required: [
    'ageGroupLabel',
    'breakfast',
    'lunch',
    'eveningSnacks',
    'dinner',
    'localFoodsHighlight',
    'generalGuidanceNote',
    'professionalReferralNote',
  ],
};

export async function generateNutritionGuidance({ ageLabel, ageGroupLabel, dietaryRestrictions }) {
  const ai = getGeminiClient();
  const model = getConfiguredGeminiModel();

  const restrictionsText = dietaryRestrictions?.trim()
    ? `Recorded dietary restrictions / preferences: ${dietaryRestrictions.trim()}.`
    : 'No specific dietary restrictions recorded.';

  const prompt = `Generate simple, practical, age-appropriate Indian home-food meal suggestions for an Anganwadi worker and parents.

Child age context: ${ageLabel} (${ageGroupLabel}).
${restrictionsText}

Include locally available Indian foods such as dal, rice, roti, khichdi, seasonal fruits, green/yellow vegetables, milk/curd (if appropriate for age and restrictions), roasted chana, poha, idli, etc.
Keep language simple, warm, and easy to understand for Anganwadi workers and families.

STRICT SAFETY RULES:
- Provide GENERAL age-appropriate food guidance ONLY, NOT a personalized medical prescription.
- Do NOT diagnose malnutrition, stunting, wasting, or nutrient deficiencies.
- Do NOT recommend any medicines, syrups, tonics, or commercial supplements.
- If growth concerns are suspected, clearly advise assessment by a qualified doctor, ANM, or healthcare professional.
- For infants under 6 months, emphasize exclusive breastfeeding as per standard public health guidance and advise consulting a health worker before introducing solids.`;

  const response = await generateWithLowLatency(ai, {
    model,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      responseMimeType: 'application/json',
      responseSchema: nutritionSchema,
      temperature: 0.4,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned an empty response while generating nutrition guidance.');
  }

  const parsed = JSON.parse(text);
  return {
    ...parsed,
    generatedByModel: model,
  };
}

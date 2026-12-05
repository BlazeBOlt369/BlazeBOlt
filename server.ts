import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const nutritionResponseSchema = {
  type: Type.OBJECT,
  properties: {
    foodName: {
      type: Type.STRING,
      description: 'Accurate name of the scanned meal, dish, or food item.',
    },
    category: {
      type: Type.STRING,
      description: 'Food category such as Complete Meal, Fast Food, Breakfast Bowl, Snack, Beverage, or Produce.',
    },
    servingSizeEstimate: {
      type: Type.STRING,
      description: 'Estimated serving size and total weight in grams (e.g., "1 bowl (435g)" or "1 burger + medium fries (480g)").',
    },
    verdict: {
      type: Type.STRING,
      description: 'Overall nutritional classification: must be exactly one of "Good", "Moderate", or "Bad".',
    },
    healthScore: {
      type: Type.INTEGER,
      description: 'Nutritional quality score from 1 to 100 based on nutrient density, protein efficiency, fiber, and processing level.',
    },
    verdictSummary: {
      type: Type.STRING,
      description: 'Clear 2-sentence clinical explanation of why this food is rated Good, Moderate, or Bad, referencing calories, protein, and key health factors.',
    },
    totalCalories: {
      type: Type.INTEGER,
      description: 'Total energy in kilocalories (kcal) for the full pictured or described portion.',
    },
    proteinGrams: {
      type: Type.NUMBER,
      description: 'Total protein content in grams (g).',
    },
    carbsGrams: {
      type: Type.NUMBER,
      description: 'Total carbohydrates in grams (g).',
    },
    fatGrams: {
      type: Type.NUMBER,
      description: 'Total fat in grams (g).',
    },
    fiberGrams: {
      type: Type.NUMBER,
      description: 'Dietary fiber in grams (g).',
    },
    sugarGrams: {
      type: Type.NUMBER,
      description: 'Total sugars in grams (g).',
    },
    saturatedFatGrams: {
      type: Type.NUMBER,
      description: 'Saturated fat in grams (g).',
    },
    sodiumMg: {
      type: Type.INTEGER,
      description: 'Total sodium in milligrams (mg).',
    },
    cholesterolMg: {
      type: Type.INTEGER,
      description: 'Total cholesterol in milligrams (mg).',
    },
    glycemicLoadEstimate: {
      type: Type.STRING,
      description: 'Estimated glycemic impact: "Low", "Medium", or "High".',
    },
    satietyRating: {
      type: Type.STRING,
      description: 'Expected fullness/satiety rating based on protein, fiber, and volume: "High Satiety", "Moderate Satiety", or "Low Satiety".',
    },
    advantages: {
      type: Type.ARRAY,
      description: 'List of 3 to 5 specific nutritional advantages and physiological health benefits of eating this food.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Concise advantage title (e.g., "High Complete Protein & Leucine Density").',
          },
          detail: {
            type: Type.STRING,
            description: 'Specific quantitative and physiological explanation of why this aspect is beneficial.',
          },
          impactLevel: {
            type: Type.STRING,
            description: 'Either "High Benefit" or "Moderate Benefit".',
          },
        },
        required: ['title', 'detail', 'impactLevel'],
      },
    },
    disadvantages: {
      type: Type.ARRAY,
      description: 'List of 2 to 5 specific nutritional disadvantages, drawbacks, or health cautions for this food.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Concise disadvantage or caution title (e.g., "Excess Sodium & Saturated Fat Load").',
          },
          detail: {
            type: Type.STRING,
            description: 'Specific quantitative and physiological explanation of the drawback or risk.',
          },
          riskLevel: {
            type: Type.STRING,
            description: 'Either "High Risk", "Moderate Caution", or "Minor Note".',
          },
        },
        required: ['title', 'detail', 'riskLevel'],
      },
    },
    ingredientsBreakdown: {
      type: Type.ARRAY,
      description: 'Component-by-component breakdown of each visible or constituent ingredient in the food.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Ingredient or component name (e.g., "Grilled Wild Salmon Fillet").',
          },
          estimatedWeightGrams: {
            type: Type.INTEGER,
            description: 'Estimated weight of this ingredient in grams.',
          },
          calories: {
            type: Type.INTEGER,
            description: 'Calories contributed by this ingredient.',
          },
          proteinGrams: {
            type: Type.NUMBER,
            description: 'Protein in grams contributed by this ingredient.',
          },
          carbsGrams: {
            type: Type.NUMBER,
            description: 'Carbohydrates in grams contributed by this ingredient.',
          },
          fatGrams: {
            type: Type.NUMBER,
            description: 'Fat in grams contributed by this ingredient.',
          },
          qualityVerdict: {
            type: Type.STRING,
            description: 'Classification of this specific ingredient: "Nutrient-Dense", "Balanced", or "Calorie-Dense / Limit".',
          },
          note: {
            type: Type.STRING,
            description: 'Brief nutritional note on this component.',
          },
        },
        required: [
          'name',
          'estimatedWeightGrams',
          'calories',
          'proteinGrams',
          'carbsGrams',
          'fatGrams',
          'qualityVerdict',
          'note',
        ],
      },
    },
    micronutrients: {
      type: Type.ARRAY,
      description: 'Top 5 notable vitamins, minerals, or bioactive compounds present in this food.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Name of vitamin, mineral, or fatty acid (e.g., "Omega-3 EPA/DHA", "Vitamin B12", "Potassium").',
          },
          amount: {
            type: Type.STRING,
            description: 'Estimated amount with units (e.g., "2.4g", "4.8mcg", "680mg").',
          },
          dailyValuePercent: {
            type: Type.INTEGER,
            description: 'Approximate percentage of Reference Daily Intake (% DV).',
          },
          role: {
            type: Type.STRING,
            description: 'Primary physiological role in the body.',
          },
        },
        required: ['name', 'amount', 'dailyValuePercent', 'role'],
      },
    },
    healthierSwapTip: {
      type: Type.STRING,
      description: 'Concrete, actionable modification to optimize the calorie-to-protein ratio or improve the health verdict of this meal.',
    },
    bestTimeToConsume: {
      type: Type.STRING,
      description: 'Optimal metabolic window to eat this food (e.g., "Post-Workout / Lunch", "Active Morning", "Occasional Treat").',
    },
  },
  required: [
    'foodName',
    'category',
    'servingSizeEstimate',
    'verdict',
    'healthScore',
    'verdictSummary',
    'totalCalories',
    'proteinGrams',
    'carbsGrams',
    'fatGrams',
    'fiberGrams',
    'sugarGrams',
    'saturatedFatGrams',
    'sodiumMg',
    'cholesterolMg',
    'glycemicLoadEstimate',
    'satietyRating',
    'advantages',
    'disadvantages',
    'ingredientsBreakdown',
    'micronutrients',
    'healthierSwapTip',
    'bestTimeToConsume',
  ],
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '20mb' }));

  app.post('/api/analyze-food', async (req, res) => {
    try {
      const { imageBase64, mimeType, foodDescription, dietaryGoal } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        foodDescription?: string;
        dietaryGoal?: string;
      };

      if (!imageBase64 && (!foodDescription || !foodDescription.trim())) {
        res.status(400).json({
          error: 'Please provide a food photo or a food description to scan.',
        });
        return;
      }

      const goalContext = dietaryGoal || 'Balanced Health & Longevity';
      const promptText = `Analyze this food and provide a rigorous clinical nutritional breakdown tailored for a user with the dietary focus: "${goalContext}".
${foodDescription ? `Additional user food description / context: "${foodDescription.trim()}".` : ''}
Accurately estimate total calories, total protein (in grams), carbohydrates, fats, fiber, sugar, saturated fat, sodium, cholesterol, individual ingredients with weights and macros, key micronutrients, concrete health advantages, concrete health disadvantages, and an honest overall verdict ("Good", "Moderate", or "Bad"). Ensure the sum of ingredient calories and protein closely matches totalCalories and proteinGrams.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (imageBase64 && mimeType) {
        const cleanBase64 = imageBase64.includes(',')
          ? imageBase64.split(',')[1]
          : imageBase64;
        parts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
      }

      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: { parts },
        config: {
          systemInstruction:
            'You are a clinical sports and medical nutritionist. Inspect food images or meal descriptions with quantitative precision. Never sugarcoat unhealthy ultra-processed or hyper-caloric foods: classify them honestly as "Bad" or "Moderate" with exact disadvantages, while highlighting any redeeming nutrients. Always verify that total calories roughly equal (proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9).',
          responseMimeType: 'application/json',
          responseSchema: nutritionResponseSchema,
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);

      // Normalize verdict strictly to Good | Moderate | Bad
      if (!['Good', 'Moderate', 'Bad'].includes(parsed.verdict)) {
        if (parsed.healthScore >= 72) parsed.verdict = 'Good';
        else if (parsed.healthScore >= 45) parsed.verdict = 'Moderate';
        else parsed.verdict = 'Bad';
      }

      res.json({ analysis: parsed });
    } catch (error: unknown) {
      console.error('Food analysis error:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to analyze food nutrition. Please check your connection and try again.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (result?.code) {
          const patchedCode = result.code.replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR disabled: WebSocket connection skipped */'
          );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.send(patchedCode);
          return;
        }
      } catch {
        // fall through to vite.middlewares
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NutriLens server running on http://localhost:${PORT}`);
  });
}

startServer();

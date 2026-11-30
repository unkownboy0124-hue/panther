import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/atelier-concierge', async (req, res) => {
  try {
    const { query, selectedSize, activeGarment } = req.body ?? {};
    if (typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ error: 'Please enter a sizing, care, or styling question.' });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are the Head Patternmaker & Client Director at MILANIST Milano.
You advise private clients on Drop 01: "Born Black", anchored by The Rosette Bomber ($1,980 — cropped boxy Italian full-grain calfskin embossed with tonal leopard rosettes, Riri M8 polished silver two-way zipper, matte virgin-wool rib trim, cupro jacquard lining, numbered edition of 10 pieces).
Complementing pieces in the capsule:
- Pleated Virgin Wool Trouser ($640 — wide architectural leg, deep black, double front pleat)
- Vibram Lug Chelsea Boot ($890 — hand-lasted Tuscan calfskin, 45mm lugged sole)

Exact Garment Measurements for The Rosette Bomber:
- Size S: Chest 116 cm / 45.7 in, Back Length 61 cm / 24.0 in, Shoulder 51 cm / 20.1 in, Sleeve 63 cm / 24.8 in
- Size M: Chest 122 cm / 48.0 in, Back Length 63 cm / 24.8 in, Shoulder 53 cm / 20.9 in, Sleeve 64.5 cm / 25.4 in
- Size L: Chest 128 cm / 50.4 in, Back Length 65 cm / 25.6 in, Shoulder 55 cm / 21.7 in, Sleeve 66 cm / 26.0 in
- Size XL: Chest 134 cm / 52.8 in, Back Length 67 cm / 26.4 in, Shoulder 57 cm / 22.4 in, Sleeve 67.5 cm / 26.6 in

Respond in crisp, authoritative, practical Milanese atelier prose. Give direct sizing recommendations (accounting for cropped length vs dropped boxy shoulders and layering), exact leather care & embossing preservation instructions, or tonal styling pairings. Keep your final recommendation concise (150–260 words) with clear section headings.`;

    const contextPrompt = `Client context:
- Selected garment: ${typeof activeGarment === 'string' ? activeGarment : 'The Rosette Bomber'}
- Currently selected size: ${typeof selectedSize === 'string' ? selectedSize : 'M'}

Client question:
${query.trim()}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-carbon',
      contents: contextPrompt,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
          includeThoughts: true,
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const thoughtSummary = parts
      .filter((p) => (p as { thought?: boolean }).thought && typeof p.text === 'string')
      .map((p) => p.text ?? '')
      .join('\n\n')
      .trim();

    const answer = (response.text ?? '').trim();

    if (!answer) {
      res.status(502).json({ error: 'Atelier Advisor returned an empty response. Please try again.' });
      return;
    }

    res.json({
      answer,
      reasoning: thoughtSummary || null,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const status = (err as { status?: number })?.status;

    if (message === 'MISSING_API_KEY') {
      res.status(400).json({
        error: 'Gemini API key is not configured. Please add your API key in Settings > Secrets.',
      });
      return;
    }

    if (status === 403 || status === 400 || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      res.status(status || 400).json({
        error: 'API key permission issue. Please check or select a valid API key in Settings > Secrets.',
      });
      return;
    }

    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'The gemini-4-carbon high-thinking model requires a billing-enabled paid API key in Settings > Secrets.',
      });
      return;
    }

    res.status(500).json({
      error: message || 'Unable to reach Atelier Advisor right now.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MILANIST server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

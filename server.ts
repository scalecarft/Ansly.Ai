import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const isProd = process.env.NODE_ENV === 'production';
const port = isProd ? Number(process.env.PORT || 3000) : 3000;

interface SandboxTurnBody {
  mode?: 'owner' | 'customer';
  message?: string;
  history?: { role: 'user' | 'model'; text: string }[];
}

interface ConsultationBody {
  name?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  teamProfile?: string;
  preferredWindow?: string;
  notes?: string;
  shareAssessment?: boolean;
  assessment?: {
    benefits?: string[];
    customBenefit?: string;
    hesitations?: string[];
    customHesitation?: string;
  } | null;
}

const consultationRequests: Array<ConsultationBody & { id: string; submittedAt: string }> = [];

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyUpstreamSandboxError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err || '');
  const lower = raw.toLowerCase();

  if (lower.includes('permission_denied') || lower.includes('api_key_invalid') || lower.includes('403')) {
    return {
      status: 503,
      code: 'GEMINI_AUTH_ERROR',
      message:
        'Live voice sandbox authentication needs attention in Settings > Secrets. You can still test the recorded HVAC call scenarios right below.',
    };
  }

  if (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('resource_exhausted') ||
    lower.includes('429')
  ) {
    return {
      status: 503,
      code: 'UPSTREAM_BUSY',
      message:
        'Ansly’s live voice model is temporarily experiencing high demand. Please retry in a few seconds, or test the recorded HVAC call scenarios below.',
    };
  }

  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message:
      'Live voice sandbox could not complete that turn right now. Please try again in a moment.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      sandboxConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      consultationMode: 'verified-request-capture',
    });
  });

  app.post('/api/sandbox/turn', async (req: Request, res: Response) => {
    const body = (req.body || {}) as SandboxTurnBody;
    const mode = body.mode === 'owner' ? 'owner' : 'customer';
    const message = String(body.message || '').trim();
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!message) {
      res.status(400).json({
        ok: false,
        state: 'error',
        code: 'EMPTY_MESSAGE',
        error: 'Please enter or speak a message for Ansly.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        state: 'error',
        code: 'GEMINI_KEY_MISSING',
        error:
          'Live voice sandbox requires a server-side GEMINI_API_KEY in Settings > Secrets. You can still test the pre-recorded HVAC sample calls and scenarios below.',
      });
      return;
    }

    const systemInstruction =
      mode === 'owner'
        ? [
            'You are Ansly, an AI voice receptionist demonstration built by ScaleCraft specifically for HVAC businesses.',
            'Right now the visitor is exploring Ansly as an HVAC business owner or operations manager.',
            'Answer directly, concisely (2-4 plain sentences), and honestly in spoken-style American English.',
            'Never invent statistics, fake customer testimonials, or unverified software guarantees.',
            'Explain clearly how Ansly handles calls using business rules: answering in the company name, capturing HVAC issue/address/ZIP, checking configured scheduling rules, handing off urgent issues like gas leaks/no heat, or queuing callbacks when full.',
            'Remind the user when relevant that pricing and custom setup rules are finalized during a consultation.',
          ].join(' ')
        : [
            'You are Ansly, the AI voice receptionist answering calls for Northline Heating and Air in an interactive HVAC customer sandbox demonstration.',
            'The visitor is roleplaying as an HVAC customer calling with a real or difficult scenario.',
            'Respond naturally, calmly, and concisely (2-3 spoken sentences), using contractions.',
            'Follow sound HVAC front-desk discipline: clarify urgent symptoms (warm air, no heat, water leak, gas smell -> recommend immediate safety/human callback), check service area/ZIP code when booking, never give guaranteed flat repair quotes over the phone without a diagnostic visit, and clearly explain when human team follow-up is needed.',
            'Never claim a real production dispatch ticket was created — this is a sandbox demonstration.',
          ].join(' ');

    const transcriptContext = history
      .map((item) => `${item.role === 'user' ? 'Visitor' : 'Ansly'}: ${item.text}`)
      .join('\n');

    const prompt = transcriptContext
      ? `${transcriptContext}\nVisitor: ${message}\nRespond as Ansly.`
      : `Visitor: ${message}\nRespond as Ansly.`;

    const modelAttempts: Array<{ model: string; backoffMs: number; useLowThinking: boolean }> = [
      { model: 'gemini-3.1-flash-lite', backoffMs: 300, useLowThinking: false },
      { model: 'gemini-4-hydrogen', backoffMs: 0, useLowThinking: true },
    ];

    let lastErr: unknown = null;

    for (const attempt of modelAttempts) {
      try {
        const generatePromise = ai.models.generateContent({
          model: attempt.model,
          contents: prompt,
          config: {
            systemInstruction,
            ...(attempt.useLowThinking
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description: 'Concise spoken-style response from Ansly.',
                },
                detectedIntent: {
                  type: Type.STRING,
                  description: 'Short label of the HVAC caller or owner intent.',
                },
                collectedDetails: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Short structured items gathered or clarified in this turn.',
                },
                suggestedNextAction: {
                  type: Type.STRING,
                  description:
                    'Appropriate next step (e.g. Offer next slot, Queue estimator callback, Escalate to on-call tech).',
                },
              },
            },
          },
        });

        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('503 Request timed out upstream')), 28000);
        });

        const response = await Promise.race([generatePromise, timeoutPromise]);

        const rawText = (response.text ?? '').trim();
        const parsed = JSON.parse(rawText || '{}') as {
          reply?: string;
          detectedIntent?: string;
          collectedDetails?: string[];
          suggestedNextAction?: string;
        };

        res.json({
          ok: true,
          state: 'speaking',
          mode,
          reply:
            parsed.reply ||
            'I heard you clearly. Let me note those details and walk through the next step based on your HVAC rules.',
          detectedIntent:
            parsed.detectedIntent || (mode === 'owner' ? 'Operations inquiry' : 'HVAC service inquiry'),
          collectedDetails: Array.isArray(parsed.collectedDetails)
            ? parsed.collectedDetails.slice(0, 4)
            : [],
          suggestedNextAction: parsed.suggestedNextAction || 'Continue sandbox check',
        });
        return;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        const isTransient =
          msg.includes('503') ||
          msg.includes('unavailable') ||
          msg.includes('high demand') ||
          msg.includes('429');
        if (!isTransient) {
          break;
        }
        if (attempt.backoffMs > 0) {
          await sleep(attempt.backoffMs);
        }
      }
    }

    const mapped = classifyUpstreamSandboxError(lastErr);
    res.status(mapped.status).json({
      ok: false,
      state: 'error',
      code: mapped.code,
      error: mapped.message,
    });
  });

  app.post('/api/consultations', (req: Request, res: Response) => {
    const body = (req.body || {}) as ConsultationBody;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const companyName = String(body.companyName || '').trim();

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({
        ok: false,
        error: 'Please enter your name and a valid work email address.',
      });
      return;
    }

    const id = `CONS-${Date.now().toString(36).toUpperCase()}`;
    const record = {
      id,
      name,
      email,
      phone: String(body.phone || '').trim(),
      companyName: companyName || 'HVAC Business',
      teamProfile: String(body.teamProfile || 'Owner-operator').trim(),
      preferredWindow: String(body.preferredWindow || 'Morning').trim(),
      notes: String(body.notes || '').trim(),
      shareAssessment: Boolean(body.shareAssessment),
      assessment: body.shareAssessment ? body.assessment ?? null : null,
      submittedAt: new Date().toISOString(),
    };

    consultationRequests.push(record);

    res.status(201).json({
      ok: true,
      requestId: id,
      submittedAt: record.submittedAt,
      sharedAssessment: record.shareAssessment,
      calendarConnected: false,
      message:
        'Consultation request recorded by Ansly / ScaleCraft. No live external calendar invite is sent automatically in this preview; a ScaleCraft team member follows up at your email to confirm your 20-minute time slot.',
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Ansly server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();

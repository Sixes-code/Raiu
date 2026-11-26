import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  getFilmByIdOrSlug,
  getSnapshot,
  getVoterBallots,
  initCompetitionStore,
  recordStreamView,
  recordVote,
} from './server/store.ts';
import type { StreamManifest } from './src/types/cinema.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const SESSION_SECRET =
  process.env.ACA_SESSION_SECRET && process.env.ACA_SESSION_SECRET.length >= 16
    ? process.env.ACA_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const STREAM_SECRET =
  process.env.ACA_STREAM_SECRET && process.env.ACA_STREAM_SECRET.length >= 16
    ? process.env.ACA_STREAM_SECRET
    : crypto.randomBytes(32).toString('hex');

interface VoterSessionPayload {
  sid: string;
  iat: number;
  exp: number;
}

interface StreamTokenPayload {
  filmId: string;
  sid: string;
  watermarkCode: string;
  exp: number;
}

function signPayload(payload: object, secret: string): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken<T>(token: string, secret: string): T | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as T & {
      exp?: number;
    };
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const auth = req.header('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token.length > 0 ? token : null;
}

function verifyRequestOrigin(req: Request, res: Response, next: NextFunction): void {
  const requestedWith = req.header('x-requested-with');
  if (requestedWith === 'AfricaCinemaAwards') {
    next();
    return;
  }
  const origin = req.header('origin');
  const host = req.header('x-forwarded-host') || req.header('host');
  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.host === host) {
        next();
        return;
      }
    } catch {
      // Invalid origin falls through
    }
  }
  res.status(403).json({ error: 'Origine de requête non autorisée.' });
}

const sseClients = new Set<Response>();

function broadcastSnapshot(): void {
  const payload = JSON.stringify(getSnapshot());
  for (const client of sseClients) {
    client.write(`event: snapshot\ndata: ${payload}\n\n`);
  }
}

async function startServer(): Promise<void> {
  await initCompetitionStore();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/api/competition', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getSnapshot());
  });

  app.post('/api/session', verifyRequestOrigin, (req, res) => {
    const existingToken = extractBearer(req);
    if (existingToken) {
      const existing = verifyToken<VoterSessionPayload>(existingToken, SESSION_SECRET);
      if (existing) {
        res.json({
          token: existingToken,
          votedFilmIds: getVoterBallots(existing.sid),
        });
        return;
      }
    }

    const sid = crypto.randomUUID();
    const now = Date.now();
    const payload: VoterSessionPayload = {
      sid,
      iat: now,
      exp: now + 24 * 60 * 60 * 1000,
    };
    const token = signPayload(payload, SESSION_SECRET);
    res.json({
      token,
      votedFilmIds: [],
    });
  });

  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    sseClients.add(res);
    res.write(`event: snapshot\ndata: ${JSON.stringify(getSnapshot())}\n\n`);

    const keepAlive = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.post('/api/films/:id/vote', verifyRequestOrigin, async (req, res) => {
    const filmId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!/^[a-z0-9-]{2,64}$/.test(filmId)) {
      res.status(400).json({ error: 'Identifiant de film invalide.' });
      return;
    }

    const token = extractBearer(req);
    const session = token ? verifyToken<VoterSessionPayload>(token, SESSION_SECRET) : null;
    if (!session) {
      res.status(401).json({ error: 'Session de vote expirée ou invalide. Veuillez actualiser.' });
      return;
    }

    const result = await recordVote(filmId, session.sid);
    if (result.status === 'not_found') {
      res.status(404).json({ error: 'Film introuvable dans la sélection.' });
      return;
    }
    if (result.status === 'closed') {
      res.status(409).json({ error: 'Le scrutin est actuellement clôturé.' });
      return;
    }
    if (result.status === 'already_voted') {
      res.status(409).json({
        error: 'Vous avez déjà soutenu ce film lors de cette session.',
        snapshot: result.snapshot,
        votedFilmIds: result.votedFilmIds,
      });
      return;
    }

    broadcastSnapshot();
    res.json({
      message: 'Vote enregistré avec succès.',
      snapshot: result.snapshot,
      votedFilmIds: result.votedFilmIds,
    });
  });

  app.post('/api/films/:id/stream-token', verifyRequestOrigin, async (req, res) => {
    const filmId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!/^[a-z0-9-]{2,64}$/.test(filmId)) {
      res.status(400).json({ error: 'Identifiant de film invalide.' });
      return;
    }

    const token = extractBearer(req);
    const session = token ? verifyToken<VoterSessionPayload>(token, SESSION_SECRET) : null;
    if (!session) {
      res.status(401).json({ error: 'Session requise pour accéder au flux sécurisé.' });
      return;
    }

    const film = getFilmByIdOrSlug(filmId);
    if (!film) {
      res.status(404).json({ error: 'Film introuvable.' });
      return;
    }

    const watermarkHash = crypto
      .createHash('sha256')
      .update(`${session.sid}:${film.id}`)
      .digest('hex')
      .slice(0, 8)
      .toUpperCase();

    const expiresAtMs = Date.now() + 5 * 60 * 1000;
    const streamPayload: StreamTokenPayload = {
      filmId: film.id,
      sid: session.sid,
      watermarkCode: `ACA-26-${watermarkHash}`,
      exp: expiresAtMs,
    };
    const streamToken = signPayload(streamPayload, STREAM_SECRET);

    await recordStreamView(film.id);
    broadcastSnapshot();

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      streamToken,
      expiresAt: new Date(expiresAtMs).toISOString(),
      watermarkCode: streamPayload.watermarkCode,
    });
  });

  app.get('/api/films/:id/stream-manifest', (req, res) => {
    const filmId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!/^[a-z0-9-]{2,64}$/.test(filmId)) {
      res.status(400).json({ error: 'Identifiant de film invalide.' });
      return;
    }

    const token = extractBearer(req);
    const payload = token ? verifyToken<StreamTokenPayload>(token, STREAM_SECRET) : null;
    if (!payload || payload.filmId !== filmId) {
      res.status(403).json({ error: 'Jeton de diffusion invalide ou expiré.' });
      return;
    }

    const film = getFilmByIdOrSlug(filmId);
    if (!film) {
      res.status(404).json({ error: 'Film introuvable.' });
      return;
    }

    const manifest: StreamManifest = {
      filmId: film.id,
      title: film.title,
      director: film.director,
      country: film.country,
      stillUrl: film.stillUrl,
      durationSec: film.trailerDurationSec,
      watermarkCode: payload.watermarkCode,
      expiresAt: new Date(payload.exp).toISOString(),
      audioProfile: film.audioProfile,
      scenes: film.trailerScenes,
    };

    res.setHeader('Cache-Control', 'no-store');
    res.json(manifest);
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build introuvable.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Africa Cinema Awards server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

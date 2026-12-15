import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';

const AUTHORIZED_ADMIN_EMAILS = [
  'dangizautobody@pm.me',
  'jaswindersohal54@gmail.com',
  'shonkijatt270808@gmail.com',
] as const;

type VercelRequest = IncomingMessage & {
  method?: string;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

function getFirebaseApiKey(): string {
  if (process.env.FIREBASE_WEB_API_KEY) {
    return process.env.FIREBASE_WEB_API_KEY;
  }
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidatePaths = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(currentDir, '../../firebase-applet-config.json'),
  ];
  for (const configPath of candidatePaths) {
    try {
      if (fs.existsSync(configPath)) {
        const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { apiKey?: string };
        if (parsed.apiKey) {
          return parsed.apiKey;
        }
      }
    } catch {
      // Try next path
    }
  }
  return '';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ authorized: false, error: 'Method not allowed.' });
    return;
  }

  const rawAuth = req.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ authorized: false, error: 'Missing authentication token.' });
    return;
  }

  const apiKey = getFirebaseApiKey();
  if (!apiKey) {
    res.status(500).json({ authorized: false, error: 'Firebase Web API key unavailable.' });
    return;
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
      }
    );
    if (!resp.ok) {
      res.status(401).json({ authorized: false, error: 'Invalid authentication token.' });
      return;
    }

    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user || !user.localId) {
      res.status(401).json({ authorized: false, error: 'Invalid authentication token.' });
      return;
    }

    const normalizedEmail = user.email?.trim().toLowerCase() || '';
    const isAuthorizedAdmin =
      user.emailVerified === true &&
      Boolean(normalizedEmail) &&
      (AUTHORIZED_ADMIN_EMAILS as readonly string[]).includes(normalizedEmail);

    if (!isAuthorizedAdmin) {
      res.status(403).json({
        authorized: false,
        error: 'Access denied. Administrator privileges are restricted.',
      });
      return;
    }

    res.status(200).json({
      authorized: true,
      uid: user.localId,
      email: user.email,
    });
  } catch {
    res.status(500).json({ authorized: false, error: 'Token verification failed.' });
  }
}

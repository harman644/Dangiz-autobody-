import type { IncomingMessage, ServerResponse } from 'http';
import { verifyAdminBearerHeader } from '../_lib/serverLogic';

type VercelRequest = IncomingMessage & {
  method?: string;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ authorized: false, error: 'Method not allowed.' });
    return;
  }

  const rawAuth = req.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  const result = await verifyAdminBearerHeader(authHeader);
  res.status(result.status).json(result.body);
}

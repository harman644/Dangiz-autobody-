import type { IncomingMessage, ServerResponse } from 'http';
import { dispatchNotificationEmail } from '../_lib/serverLogic';

type VercelRequest = IncomingMessage & {
  method?: string;
  body?: unknown;
};

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ sent: false, error: 'Method not allowed.' });
    return;
  }

  const body =
    typeof req.body === 'string'
      ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
      : ((req.body || {}) as Record<string, unknown>);

  const result = await dispatchNotificationEmail(
    body as {
      type?: 'booking' | 'claim' | 'enquiry';
      referenceCode?: string;
      customerName?: string;
      customerEmail?: string;
      subject?: string;
      summary?: string;
    }
  );
  res.status(result.status).json(result.body);
}

import type { IncomingMessage, ServerResponse } from 'http';
import { AUTHORIZED_ADMIN_EMAILS, isSmtpConfigured } from './_lib/serverLogic';

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  res.status(200).json({
    configured: isSmtpConfigured(),
    adminNotifyEmail: process.env.ADMIN_NOTIFY_EMAIL || AUTHORIZED_ADMIN_EMAILS.join(', '),
  });
}

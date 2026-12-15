import type { IncomingMessage, ServerResponse } from 'node:http';

const AUTHORIZED_ADMIN_EMAILS = [
  'dangizautobody@pm.me',
  'jaswindersohal54@gmail.com',
  'shonkijatt270808@gmail.com',
] as const;

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  const configured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  res.status(200).json({
    configured,
    adminNotifyEmail: process.env.ADMIN_NOTIFY_EMAIL || AUTHORIZED_ADMIN_EMAILS.join(', '),
  });
}

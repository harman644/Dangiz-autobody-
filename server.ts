import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  AUTHORIZED_ADMIN_EMAILS,
  dispatchNotificationEmail,
  isSmtpConfigured,
  verifyAdminBearerHeader,
} from './api/_lib/serverLogic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'DANGIZ AUTOBODY PVT LTD' });
  });

  app.get('/api/email-status', (_req: Request, res: Response) => {
    res.json({
      configured: isSmtpConfigured(),
      adminNotifyEmail: process.env.ADMIN_NOTIFY_EMAIL || AUTHORIZED_ADMIN_EMAILS.join(', '),
    });
  });

  // Server-side admin role verification using Firebase Identity Toolkit verification
  app.post('/api/auth/verify-admin', async (req: Request, res: Response) => {
    const result = await verifyAdminBearerHeader(req.headers.authorization);
    res.status(result.status).json(result.body);
  });

  // Configurable email notification endpoint (bookings, insurance claims, enquiries)
  app.post('/api/notify/email', async (req: Request, res: Response) => {
    const result = await dispatchNotificationEmail(
      req.body as {
        type?: 'booking' | 'claim' | 'enquiry';
        referenceCode?: string;
        customerName?: string;
        customerEmail?: string;
        subject?: string;
        summary?: string;
      }
    );
    res.status(result.status).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DANGIZ AUTOBODY PVT LTD server running on port ${PORT}`);
  });
}

createApp();

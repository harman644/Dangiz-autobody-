import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const AUTHORIZED_ADMIN_EMAILS = [
  'dangizautobody@pm.me',
  'jaswindersohal54@gmail.com',
  'shonkijatt270808@gmail.com',
] as const;
const PORT = Number(process.env.PORT || 3000);

function getFirebaseApiKey(): string {
  if (process.env.FIREBASE_WEB_API_KEY) {
    return process.env.FIREBASE_WEB_API_KEY;
  }
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { apiKey?: string };
      return parsed.apiKey || '';
    }
  } catch {
    // Fallback if config is absent
  }
  return '';
}

async function verifyFirebaseIdToken(idToken: string): Promise<{
  valid: boolean;
  uid?: string;
  email?: string;
  emailVerified?: boolean;
}> {
  const apiKey = getFirebaseApiKey();
  if (!apiKey || !idToken) {
    return { valid: false };
  }
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) {
      return { valid: false };
    }
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user || !user.localId) {
      return { valid: false };
    }
    return {
      valid: true,
      uid: user.localId,
      email: user.email,
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return { valid: false };
  }
}

function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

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
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({ authorized: false, error: 'Missing authentication token.' });
      return;
    }

    const verified = await verifyFirebaseIdToken(token);
    if (!verified.valid) {
      res.status(401).json({ authorized: false, error: 'Invalid authentication token.' });
      return;
    }

    const normalizedEmail = verified.email?.trim().toLowerCase() || '';
    const isAuthorizedAdmin =
      verified.emailVerified === true &&
      Boolean(normalizedEmail) &&
      (AUTHORIZED_ADMIN_EMAILS as readonly string[]).includes(normalizedEmail);

    if (!isAuthorizedAdmin) {
      res.status(403).json({
        authorized: false,
        error: 'Access denied. Administrator privileges are restricted.',
      });
      return;
    }

    res.json({
      authorized: true,
      uid: verified.uid,
      email: verified.email,
    });
  });

  // Configurable email notification endpoint (bookings, insurance claims, enquiries)
  app.post('/api/notify/email', async (req: Request, res: Response) => {
    const { type, referenceCode, customerName, customerEmail, subject, summary } = req.body as {
      type?: 'booking' | 'claim' | 'enquiry';
      referenceCode?: string;
      customerName?: string;
      customerEmail?: string;
      subject?: string;
      summary?: string;
    };

    if (!type || !customerEmail || !customerName) {
      res.status(400).json({ sent: false, error: 'Missing required notification details.' });
      return;
    }

    if (!isSmtpConfigured()) {
      res.status(200).json({
        sent: false,
        configured: false,
        message:
          'Record saved to CRM. Automated email dispatch requires SMTP configuration in environment settings.',
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const fromAddress =
        process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@dangizautobody.com';
      const adminNotify =
        process.env.ADMIN_NOTIFY_EMAIL || AUTHORIZED_ADMIN_EMAILS.join(', ');
      const titleLine =
        subject ||
        (type === 'booking'
          ? `Service Booking Confirmation — ${referenceCode || 'DANGIZ'}`
          : type === 'claim'
          ? `Insurance Claim Received — ${referenceCode || 'DANGIZ'}`
          : 'New Website Enquiry — DANGIZ AUTOBODY PVT LTD');

      const safeSummary = (summary || '').replace(/[<>]/g, '');

      await transporter.sendMail({
        from: fromAddress,
        to: customerEmail,
        subject: titleLine,
        text: [
          `Dear ${customerName},`,
          '',
          'Thank you for contacting DANGIZ AUTOBODY PVT LTD.',
          referenceCode ? `Reference ID: ${referenceCode}` : '',
          safeSummary,
          '',
          'Our specialists will follow up with you promptly.',
          '',
          'DANGIZ AUTOBODY PVT LTD',
          'PRECISION IN CRAFTSMANSHIP. EXCELLENCE IN EVERY DETAIL.',
        ]
          .filter(Boolean)
          .join('\n'),
      });

      await transporter.sendMail({
        from: fromAddress,
        to: adminNotify,
        subject: `[CRM Alert] ${titleLine}`,
        text: [
          `Type: ${type.toUpperCase()}`,
          referenceCode ? `Reference ID: ${referenceCode}` : '',
          `Customer: ${customerName} (${customerEmail})`,
          safeSummary,
        ]
          .filter(Boolean)
          .join('\n'),
      });

      res.json({ sent: true, configured: true });
    } catch (error) {
      console.error('Email notification dispatch failed:', error);
      res.status(500).json({
        sent: false,
        configured: true,
        error: 'Failed to dispatch email notification.',
      });
    }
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

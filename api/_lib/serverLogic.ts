import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';

export const AUTHORIZED_ADMIN_EMAILS = [
  'dangizautobody@pm.me',
  'jaswindersohal54@gmail.com',
  'shonkijatt270808@gmail.com',
] as const;

interface FirebaseConfigFile {
  apiKey?: string;
}

export function getFirebaseApiKey(): string {
  if (process.env.FIREBASE_WEB_API_KEY) {
    return process.env.FIREBASE_WEB_API_KEY;
  }
  const candidatePaths = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../firebase-applet-config.json'),
  ];
  for (const configPath of candidatePaths) {
    try {
      if (fs.existsSync(configPath)) {
        const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseConfigFile;
        if (parsed.apiKey) {
          return parsed.apiKey;
        }
      }
    } catch {
      // Continue trying fallback paths
    }
  }
  return '';
}

export async function verifyFirebaseIdToken(idToken: string): Promise<{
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

export async function verifyAdminBearerHeader(authHeader?: string): Promise<{
  status: number;
  body: {
    authorized: boolean;
    uid?: string;
    email?: string;
    error?: string;
  };
}> {
  const header = authHeader || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    return {
      status: 401,
      body: { authorized: false, error: 'Missing authentication token.' },
    };
  }

  const verified = await verifyFirebaseIdToken(token);
  if (!verified.valid) {
    return {
      status: 401,
      body: { authorized: false, error: 'Invalid authentication token.' },
    };
  }

  const normalizedEmail = verified.email?.trim().toLowerCase() || '';
  const isAuthorizedAdmin =
    verified.emailVerified === true &&
    Boolean(normalizedEmail) &&
    (AUTHORIZED_ADMIN_EMAILS as readonly string[]).includes(normalizedEmail);

  if (!isAuthorizedAdmin) {
    return {
      status: 403,
      body: {
        authorized: false,
        error: 'Access denied. Administrator privileges are restricted.',
      },
    };
  }

  return {
    status: 200,
    body: {
      authorized: true,
      uid: verified.uid,
      email: verified.email,
    },
  };
}

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function dispatchNotificationEmail(payload: {
  type?: 'booking' | 'claim' | 'enquiry';
  referenceCode?: string;
  customerName?: string;
  customerEmail?: string;
  subject?: string;
  summary?: string;
}): Promise<{
  status: number;
  body: Record<string, unknown>;
}> {
  const { type, referenceCode, customerName, customerEmail, subject, summary } = payload;

  if (!type || !customerEmail || !customerName) {
    return {
      status: 400,
      body: { sent: false, error: 'Missing required notification details.' },
    };
  }

  if (!isSmtpConfigured()) {
    return {
      status: 200,
      body: {
        sent: false,
        configured: false,
        message:
          'Record saved to CRM. Automated email dispatch requires SMTP configuration in environment settings.',
      },
    };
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

    return {
      status: 200,
      body: { sent: true, configured: true },
    };
  } catch (error) {
    console.error('Email notification dispatch failed:', error);
    return {
      status: 500,
      body: {
        sent: false,
        configured: true,
        error: 'Failed to dispatch email notification.',
      },
    };
  }
}

import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';

const AUTHORIZED_ADMIN_EMAILS = [
  'dangizautobody@pm.me',
  'jaswindersohal54@gmail.com',
  'shonkijatt270808@gmail.com',
] as const;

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

  const { type, referenceCode, customerName, customerEmail, subject, summary } = body as {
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

  const smtpConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  if (!smtpConfigured) {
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

    res.status(200).json({ sent: true, configured: true });
  } catch (error) {
    console.error('Email notification dispatch failed:', error);
    res.status(500).json({
      sent: false,
      configured: true,
      error: 'Failed to dispatch email notification.',
    });
  }
}

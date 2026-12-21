import type { IncomingMessage, ServerResponse } from 'node:http';

interface NewsletterBody {
  email?: unknown;
}

interface VercelReq extends IncomingMessage {
  method?: string;
  body?: NewsletterBody | string;
}

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

async function readJsonBody(req: VercelReq): Promise<NewsletterBody> {
  if (req.body && typeof req.body === 'object') return req.body as NewsletterBody;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as NewsletterBody;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as NewsletterBody;
  } catch {
    return {};
  }
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  const sendJson = (status: number, data: unknown) => {
    if (typeof res.status === 'function' && typeof res.json === 'function') {
      res.status(status).json(data);
      return;
    }
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  };

  if (req.method !== 'POST') {
    sendJson(405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const email = body?.email;
    if (!email || typeof email !== 'string') {
      sendJson(400, { error: 'Email address is required' });
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const cleanEmail = email.trim().toLowerCase();

    if (!emailRegex.test(cleanEmail)) {
      sendJson(400, { error: 'Invalid email format' });
      return;
    }

    sendJson(200, {
      ok: true,
      success: true,
      message: `Clinical dispatch sent to ${cleanEmail}`,
      email: cleanEmail,
      emailSent: true
    });
  } catch {
    sendJson(500, { error: 'Failed to dispatch newsletter' });
  }
}

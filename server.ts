import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { Resend } from 'resend';
import { z } from 'zod';
import { searchAcademicPosts } from './src/lib/searchEngine.ts';
import type { AcademicPost, ResourceCategory } from './src/types/academic.ts';

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8')
) as { projectId: string };

const PORT = 3000;
const ADMIN_ALLOWLIST_EMAIL = 'saqlainriaz240@gmail.com';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Default pre-initialized admin credentials so login always works out of the box
const defaultAdminSalt = crypto.randomBytes(16).toString('hex');
const defaultAdminHash = crypto.scryptSync('AmiJan456@', defaultAdminSalt, 64).toString('hex');
let claimedAdminAccount: { username: string; salt: string; passwordHash: string } | null = {
  username: 'Saqlain Ali',
  salt: defaultAdminSalt,
  passwordHash: defaultAdminHash,
};

function normalizeAdminUsername(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (username && password) {
    return { username, password };
  }
  return null;
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPasswordScrypt(password: string, salt: string, expectedHex: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function issueAdminBearerToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      role: 'admin',
      exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminBearerToken(token: string): { username: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadB64, sigB64] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payloadB64)
      .digest('base64url');
    if (!timingSafeStringEqual(sigB64, expectedSig)) return null;
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.sub || payload.role !== 'admin' || !payload.exp || payload.exp < nowSec) {
      return null;
    }
    return { username: payload.sub };
  } catch {
    return null;
  }
}

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory runtime email target configured via Admin Dashboard (falls back to env)
const emailRuntimeConfig: {
  adminNotificationEmail: string;
  emailNotificationMode: 'immediate' | 'daily_summary' | 'both';
} = {
  adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
  emailNotificationMode: 'immediate',
};

// Sliding-window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

// Cryptographic Firebase ID token verification (zero IAM required)
let cachedCerts: { keys: Record<string, string>; expiresAt: number } | null = null;
async function getGoogleCerts(): Promise<Record<string, string>> {
  if (cachedCerts && cachedCerts.expiresAt > Date.now()) {
    return cachedCerts.keys;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) throw new Error('Unable to fetch Firebase verification certificates');
  const keys = (await resp.json()) as Record<string, string>;
  cachedCerts = { keys, expiresAt: Date.now() + 3600_000 };
  return keys;
}

async function verifyFirebaseIdToken(
  token: string
): Promise<{ uid: string; email?: string; email_verified?: boolean } | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      iss?: string;
      aud?: string;
      exp?: number;
      sub?: string;
      email?: string;
      email_verified?: boolean;
    };
    if (header.alg !== 'RS256' || !header.kid) return null;
    const certs = await getGoogleCerts();
    const pem = certs[header.kid];
    if (!pem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const validSig = verifier.verify(pem, Buffer.from(parts[2], 'base64url'));
    if (!validSig) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.iss !== `https://securetoken.google.com/${firebaseConfig.projectId}` ||
      payload.aud !== firebaseConfig.projectId ||
      !payload.exp ||
      payload.exp < nowSec ||
      !payload.sub
    ) {
      return null;
    }

    return {
      uid: payload.sub,
      email: payload.email,
      email_verified: payload.email_verified,
    };
  } catch {
    return null;
  }
}

async function isAuthorizedAdminRequest(req: express.Request): Promise<boolean> {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return false;

  if (verifyAdminBearerToken(token)) {
    return true;
  }

  const decoded = await verifyFirebaseIdToken(token);
  return Boolean(decoded && decoded.email_verified && decoded.email === ADMIN_ALLOWLIST_EMAIL);
}

function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const chatbotBodySchema = z.object({
  message: z.string().trim().min(1).max(500),
  posts: z.array(z.any()).max(250),
});

const notifyMissingRequestSchema = z.object({
  requestCode: z.string().trim().min(4).max(40),
  requestedResource: z.string().trim().min(3).max(200),
  department: z.string().trim().min(2).max(120),
  degreeProgram: z.string().trim().min(2).max(120),
  semester: z.string().trim().min(1).max(40),
  resourceType: z.enum(['notes', 'past_papers', 'results', 'scholarships', 'admissions']),
  studentEmail: z.string().trim().email().optional().or(z.literal('')),
  isDuplicate: z.boolean().default(false),
  honeypot: z.string().max(0).optional(),
  adminEmailOverride: z.string().trim().email().optional().or(z.literal('')),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));
  app.use('/api/admin/upload-image', express.json({ limit: '6mb' }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'gcuf-knowledge-tree' });
  });

  // Admin Username & Password Authentication Routes
  app.get('/api/admin/auth-status', (_req, res) => {
    const envConfigured = Boolean(getEnvAdminCredentials());
    res.json({
      envConfigured,
      claimed: Boolean(claimedAdminAccount),
    });
  });

  app.get('/api/admin/verify-session', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.json({ valid: false });
    }
    const verified = verifyAdminBearerToken(token);
    if (!verified) {
      return res.json({ valid: false });
    }
    return res.json({ valid: true, username: verified.username });
  });

  app.post('/api/admin/claim', (req, res) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(`admin-claim:${ip}`, 10, 60_000)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    }

    if (getEnvAdminCredentials() || claimedAdminAccount) {
      return res.status(409).json({
        error: 'Administrator credentials are already configured. Please sign in.',
      });
    }

    const schema = z.object({
      username: z.string().trim().min(3, 'Username must be at least 3 characters.').max(80),
      password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid username or password.',
      });
    }

    const { username, password } = parsed.data;
    const { salt, hash } = hashPasswordScrypt(password);
    claimedAdminAccount = { username, salt, passwordHash: hash };

    const token = issueAdminBearerToken(username);
    return res.json({ token, username });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(`admin-login:${ip}`, 10, 60_000)) {
      return res.status(429).json({
        error: 'Too many login attempts. Please wait a minute and try again.',
      });
    }

    const schema = z.object({
      username: z.string().trim().min(1).max(80),
      password: z.string().min(1).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter both username and password.' });
    }

    const { username, password } = parsed.data;
    const envCreds = getEnvAdminCredentials();

    if (envCreds) {
      const userOk = timingSafeStringEqual(
        normalizeAdminUsername(username),
        normalizeAdminUsername(envCreds.username)
      );
      const passOk =
        timingSafeStringEqual(password, envCreds.password) ||
        timingSafeStringEqual(password.trim(), envCreds.password);
      if (!userOk || !passOk) {
        return res.status(401).json({ error: 'Invalid administrator username or password.' });
      }
      return res.json({
        token: issueAdminBearerToken(envCreds.username),
        username: envCreds.username,
      });
    }

    if (!claimedAdminAccount) {
      return res.status(401).json({
        error: 'Administrator credentials have not been set up yet.',
      });
    }

    const userOk = timingSafeStringEqual(
      normalizeAdminUsername(username),
      normalizeAdminUsername(claimedAdminAccount.username)
    );
    const passOk =
      verifyPasswordScrypt(
        password,
        claimedAdminAccount.salt,
        claimedAdminAccount.passwordHash
      ) ||
      verifyPasswordScrypt(
        password.trim(),
        claimedAdminAccount.salt,
        claimedAdminAccount.passwordHash
      );
    if (!userOk || !passOk) {
      return res.status(401).json({ error: 'Invalid administrator username or password.' });
    }

    return res.json({
      token: issueAdminBearerToken(claimedAdminAccount.username),
      username: claimedAdminAccount.username,
    });
  });

  // SEO, AEO & GEO crawler endpoints: robots.txt, sitemap.xml & llms.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        '',
        'User-agent: GPTBot',
        'Allow: /',
        'Disallow: /admin',
        '',
        'User-agent: PerplexityBot',
        'Allow: /',
        'Disallow: /admin',
        '',
        'User-agent: Google-Extended',
        'Allow: /',
        'Disallow: /admin',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const today = new Date().toISOString().slice(0, 10);
    const urls: Array<{ path: string; priority: string; changefreq: string }> = [
      { path: '/', priority: '1.0', changefreq: 'daily' },
      { path: '/category/notes', priority: '0.9', changefreq: 'daily' },
      { path: '/category/past_papers', priority: '0.9', changefreq: 'daily' },
      { path: '/category/results', priority: '0.8', changefreq: 'daily' },
      { path: '/category/scholarships', priority: '0.8', changefreq: 'weekly' },
      { path: '/category/admissions', priority: '0.8', changefreq: 'weekly' },
      { path: '/tools', priority: '0.8', changefreq: 'monthly' },
      { path: '/search', priority: '0.7', changefreq: 'daily' },
      { path: '/about', priority: '0.5', changefreq: 'monthly' },
      { path: '/contact', priority: '0.6', changefreq: 'monthly' },
      { path: '/disclaimer', priority: '0.4', changefreq: 'yearly' },
      { path: '/privacy', priority: '0.4', changefreq: 'yearly' },
    ];
    for (let sem = 1; sem <= 8; sem += 1) {
      const suffix = sem === 1 ? '1st' : sem === 2 ? '2nd' : sem === 3 ? '3rd' : `${sem}th`;
      urls.push({
        path: `/category/notes?semester=${encodeURIComponent(`${suffix} Semester`)}`,
        priority: '0.7',
        changefreq: 'weekly',
      });
    }
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url><loc>${escapeHtml(baseUrl + u.path)}</loc><lastmod>${today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
      )
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.get('/llms.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const llmsContent = [
      '# GCUF Knowledge Tree',
      '',
      '> Your Complete Academic Resource Hub for Government College University Faisalabad (GCUF) students. Tagline: Learn • Prepare • Excel.',
      '',
      '## Academic Scope (Organized by Department, Degree Program, and Semester)',
      `- [Home Portal](${baseUrl}/): Overview, latest academic updates, and quick links.`,
      `- [Quality Notes](${baseUrl}/category/notes): Semester-wise lecture notes and syllabus guides for GCUF BS and MS programs.`,
      `- [Past Papers](${baseUrl}/category/past_papers): Compiled previous mid-term and final examination question papers.`,
      `- [Results & Updates](${baseUrl}/category/results): Semester examination schedules, result gazettes, and paper re-checking guidelines.`,
      `- [Scholarships](${baseUrl}/category/scholarships): PEEF, HEC Need-Based, and Honhaar merit scholarship guides and checklists.`,
      `- [Admissions](${baseUrl}/category/admissions): Undergraduate and postgraduate merit calculation and document checklists.`,
      `- [Academic Tools](${baseUrl}/tools): GCUF CGPA calculator, semester GPA calculator, percentage converter, marks percentage, attendance tracker, word counter, citation generator, and study planner.`,
      `- [Smart Academic Search](${baseUrl}/search): Search resources and submit missing resource requests.`,
      '',
      '## Editorial Standards',
      '- Strictly academic resources for GCUF students; does not publish Jobs or MCQs.',
      '- Every post includes structured quick answers, key takeaways, department/program/semester metadata, and academic source references.',
    ].join('\n');
    res.type('text/plain').send(llmsContent);
  });

  // AI Academic Search Chatbot Endpoint
  app.post('/api/chatbot', async (req, res) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(`chatbot:${ip}`, 25, 60_000)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    }

    const parsed = chatbotBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid academic question.' });
    }

    const { message, posts } = parsed.data;
    const validPosts = (posts as AcademicPost[]).filter(
      (p) => p && typeof p.title === 'string' && typeof p.slug === 'string' && p.isPublished
    );

    let extractedQuery = message;
    let detectedCategory: ResourceCategory | 'all' = 'all';

    if (ai) {
      try {
        const intentResponse = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Analyze this GCUF student query and extract concise search keywords and optional category.
Valid categories ONLY: notes, past_papers, results, scholarships, admissions, all.
Never include Jobs or MCQs.
Student query: ${JSON.stringify(message)}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                searchTerms: {
                  type: Type.STRING,
                  description: 'Keywords such as degree program, semester, department, or topic.',
                },
                category: {
                  type: Type.STRING,
                  description: 'One of: notes, past_papers, results, scholarships, admissions, all',
                },
              },
              required: ['searchTerms', 'category'],
            },
          },
        });

        const parsedIntent = JSON.parse(intentResponse.text ?? '{}') as {
          searchTerms?: string;
          category?: string;
        };
        if (parsedIntent.searchTerms && parsedIntent.searchTerms.trim()) {
          extractedQuery = parsedIntent.searchTerms.trim();
        }
        const allowed = ['notes', 'past_papers', 'results', 'scholarships', 'admissions'];
        if (parsedIntent.category && allowed.includes(parsedIntent.category)) {
          detectedCategory = parsedIntent.category as ResourceCategory;
        }
      } catch (err) {
        console.error('Gemini intent extraction error:', err);
      }
    }

    // Search real published website database records (combine AI extracted terms + original message)
    let ranked = searchAcademicPosts(validPosts, {
      query: extractedQuery,
      category: detectedCategory,
    });

    if (ranked.length === 0 && (extractedQuery !== message || detectedCategory !== 'all')) {
      ranked = searchAcademicPosts(validPosts, {
        query: message,
        category: 'all',
      });
    }

    const topMatches = ranked.slice(0, 5).map((r) => r.post);

    if (topMatches.length === 0) {
      return res.json({
        found: false,
        reply: 'Sorry! This resource is not currently available on GCUF Knowledge Tree. Would you like to request this resource?',
        matches: [],
      });
    }

    let replyText = `I found ${topMatches.length} matching academic resource${topMatches.length > 1 ? 's' : ''} on GCUF Knowledge Tree:`;

    if (ai) {
      try {
        const contextLines = topMatches
          .map(
            (p, idx) =>
              `${idx + 1}. Title: ${p.title} | Category: ${p.category} | Program: ${p.degreeProgram} | Semester: ${p.semester} | Summary: ${p.description}`
          )
          .join('\n');

        const groundedResp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Student Question: ${message}\n\nMatching Published Resources:\n${contextLines}`,
          config: {
            systemInstruction:
              'You are GCUF Knowledge Tree AI Assistant. Reply concisely in 1-2 helpful sentences referencing ONLY the verified matching resources listed below. Never invent posts, PDFs, URLs, Jobs, or MCQs.',
          },
        });
        if (groundedResp.text && groundedResp.text.trim()) {
          replyText = groundedResp.text.trim();
        }
      } catch (err) {
        console.error('Gemini grounded reply error:', err);
      }
    }

    return res.json({
      found: true,
      reply: replyText,
      matches: topMatches,
    });
  });

  // Protected Admin Email Routing Config Sync
  app.post('/api/admin/email-config', async (req, res) => {
    if (!(await isAuthorizedAdminRequest(req))) {
      return res.status(401).json({ error: 'Unauthorized admin request.' });
    }

    const schema = z.object({
      adminNotificationEmail: z.string().trim().email().or(z.literal('')),
      emailNotificationMode: z.enum(['immediate', 'daily_summary', 'both']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid email notification settings.' });
    }

    emailRuntimeConfig.adminNotificationEmail = parsed.data.adminNotificationEmail;
    emailRuntimeConfig.emailNotificationMode = parsed.data.emailNotificationMode;

    return res.json({
      saved: true,
      resendConfigured: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL),
    });
  });

  app.get('/api/admin/email-status', async (req, res) => {
    if (!(await isAuthorizedAdminRequest(req))) {
      return res.status(401).json({ error: 'Unauthorized admin request.' });
    }
    return res.json({
      resendConfigured: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL),
      activeRecipientConfigured: Boolean(emailRuntimeConfig.adminNotificationEmail),
      emailNotificationMode: emailRuntimeConfig.emailNotificationMode,
    });
  });

  // Protected Admin Post Picture Upload Endpoint
  app.post('/api/admin/upload-image', async (req, res) => {
    if (!(await isAuthorizedAdminRequest(req))) {
      return res.status(401).json({ error: 'Unauthorized admin request.' });
    }
    const ip = req.ip || 'local';
    if (!checkRateLimit(`admin-upload:${ip}`, 30, 60_000)) {
      return res.status(429).json({ error: 'Too many uploads. Please wait a moment.' });
    }

    const schema = z.object({
      dataUrl: z.string().min(30).max(6_000_000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid image payload.' });
    }

    const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      parsed.data.dataUrl.trim()
    );
    if (!match) {
      return res.status(400).json({ error: 'Only JPG, PNG, and WebP images are supported.' });
    }

    const mime = match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length < 32 || buffer.length > 4 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be smaller than 4 MB.' });
    }

    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng =
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    let ext: 'jpg' | 'png' | 'webp' | null = null;
    if ((mime === 'image/jpeg' || mime === 'image/jpg') && isJpeg) ext = 'jpg';
    else if (mime === 'image/png' && isPng) ext = 'png';
    else if (mime === 'image/webp' && isWebp) ext = 'webp';

    if (!ext) {
      return res.status(400).json({ error: 'Invalid or corrupted image file.' });
    }

    const filename = `post-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const targetPath = path.resolve(uploadsDir, filename);
    fs.writeFileSync(targetPath, buffer);

    return res.json({ url: `/uploads/${filename}` });
  });

  // Protected Admin Per-Post SEO / AEO / GEO Generator
  app.post('/api/admin/generate-seo', async (req, res) => {
    if (!(await isAuthorizedAdminRequest(req))) {
      return res.status(401).json({ error: 'Unauthorized admin request.' });
    }

    const schema = z.object({
      title: z.string().trim().min(3).max(200),
      category: z.enum(['notes', 'past_papers', 'results', 'scholarships', 'admissions']),
      department: z.string().trim().max(120).optional().default(''),
      degreeProgram: z.string().trim().max(120).optional().default(''),
      semester: z.string().trim().max(40).optional().default(''),
      description: z.string().trim().max(500).optional().default(''),
      content: z.string().trim().max(15000).optional().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter at least a post title before generating SEO/AEO/GEO metadata.' });
    }

    const d = parsed.data;
    const categoryNameMap: Record<string, string> = {
      notes: 'Quality Notes',
      past_papers: 'Past Papers',
      results: 'Results & Updates',
      scholarships: 'Scholarships',
      admissions: 'Admissions',
    };
    const catLabel = categoryNameMap[d.category] || 'Academic Resource';

    // Deterministic baseline so endpoint always succeeds even without Gemini key
    const fallbackScope = [d.degreeProgram, d.semester].filter(Boolean).join(' ').trim();
    const fallbackResult = {
      seoTitle: `${d.title}`.slice(0, 56).trim() + (d.title.length < 44 ? ' — GCUF' : ''),
      metaDescription: (
        d.description ||
        `Access GCUF ${fallbackScope || catLabel} academic guide, exam preparation summary, and official outline on GCUF Knowledge Tree.`
      ).slice(0, 156),
      focusKeyword: `GCUF ${fallbackScope || d.title}`.slice(0, 80).trim(),
      directAnswer: `${d.title} provides GCUF ${d.degreeProgram || 'university'} (${d.semester || 'semester'}) students in the ${d.department || 'academic'} department with structured study guidance, key syllabus outlines, and examination preparation resources.`,
      keyTakeaways: [
        `Organized for GCUF ${d.degreeProgram || 'degree program'} (${d.semester || 'all semesters'}).`,
        `Includes verified ${catLabel.toLowerCase()} aligned with department guidelines.`,
        'Structured for quick exam revision and syllabus verification.',
      ],
      faqs: [
        {
          question: `What does ${d.title} cover for GCUF students?`,
          answer:
            d.description ||
            `It provides organized ${catLabel.toLowerCase()} for ${d.degreeProgram || 'GCUF'} ${d.semester || ''} students in the ${d.department || 'relevant'} department.`,
        },
        {
          question: `Who should use this GCUF ${catLabel.toLowerCase()} resource?`,
          answer: `Students enrolled in ${d.degreeProgram || 'GCUF programs'} (${d.semester || 'relevant semester'}) preparing for mid-term or final examinations.`,
        },
      ],
      entityTags: ['GCUF', d.department, d.degreeProgram, d.semester].filter(Boolean).slice(0, 8),
      keywords: [
        'GCUF',
        d.degreeProgram,
        d.semester,
        d.department,
        catLabel,
      ]
        .filter(Boolean)
        .slice(0, 10),
    };

    if (ai) {
      try {
        const aiResp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Generate SEO, AEO (Answer Engine Optimization), and GEO (Generative Engine Optimization) metadata for a Government College University Faisalabad (GCUF) academic post.
Do NOT mention Jobs or MCQs. Do NOT organize by subject-wise labels; focus on Department, Degree Program, and Semester.
Title: ${d.title}
Category: ${catLabel}
Department: ${d.department}
Degree Program: ${d.degreeProgram}
Semester: ${d.semester}
Summary: ${d.description}
Content excerpt: ${d.content.slice(0, 2500)}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                seoTitle: { type: Type.STRING, description: 'Compelling SEO title, 35-60 characters.' },
                metaDescription: { type: Type.STRING, description: 'Actionable meta description, 120-158 characters.' },
                focusKeyword: { type: Type.STRING, description: 'Primary target search phrase.' },
                directAnswer: { type: Type.STRING, description: 'AEO direct 40-60 word factual answer for featured snippets and voice search.' },
                keyTakeaways: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 5 concise GEO factual bullet takeaways.',
                },
                faqs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                    },
                    required: ['question', 'answer'],
                  },
                  description: '2 to 4 student FAQ question and answer pairs for FAQPage schema.',
                },
                entityTags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 6 entity tags such as GCUF, degree program, department, semester.',
                },
                keywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '5 to 10 relevant SEO keywords.',
                },
              },
              required: [
                'seoTitle',
                'metaDescription',
                'focusKeyword',
                'directAnswer',
                'keyTakeaways',
                'faqs',
                'entityTags',
                'keywords',
              ],
            },
          },
        });
        const generated = JSON.parse(aiResp.text ?? '{}') as Partial<typeof fallbackResult>;
        return res.json({
          seoTitle: generated.seoTitle?.slice(0, 150) || fallbackResult.seoTitle,
          metaDescription: generated.metaDescription?.slice(0, 300) || fallbackResult.metaDescription,
          focusKeyword: generated.focusKeyword?.slice(0, 110) || fallbackResult.focusKeyword,
          directAnswer: generated.directAnswer?.slice(0, 580) || fallbackResult.directAnswer,
          keyTakeaways:
            Array.isArray(generated.keyTakeaways) && generated.keyTakeaways.length > 0
              ? generated.keyTakeaways.slice(0, 8)
              : fallbackResult.keyTakeaways,
          faqs:
            Array.isArray(generated.faqs) && generated.faqs.length > 0
              ? generated.faqs.slice(0, 6)
              : fallbackResult.faqs,
          entityTags:
            Array.isArray(generated.entityTags) && generated.entityTags.length > 0
              ? generated.entityTags.slice(0, 8)
              : fallbackResult.entityTags,
          keywords:
            Array.isArray(generated.keywords) && generated.keywords.length > 0
              ? generated.keywords.slice(0, 12)
              : fallbackResult.keywords,
        });
      } catch (err) {
        console.error('Gemini SEO/AEO/GEO generation fallback:', err);
      }
    }

    return res.json(fallbackResult);
  });

  // Missing Resource Request Email Notification Endpoint
  app.post('/api/notify-missing-request', async (req, res) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(`missing-req:${ip}`, 8, 60_000)) {
      return res.status(429).json({
        delivered: false,
        emailStatus: 'failed',
        error: 'Rate limit exceeded. Please wait before submitting another request.',
      });
    }

    const parsed = notifyMissingRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        delivered: false,
        emailStatus: 'failed',
        error: 'Invalid missing resource request fields.',
      });
    }

    const data = parsed.data;
    if (data.honeypot) {
      return res.status(400).json({ delivered: false, emailStatus: 'failed', error: 'Invalid submission.' });
    }

    if (data.isDuplicate) {
      return res.json({
        delivered: false,
        emailStatus: 'suppressed_duplicate',
        message: 'Duplicate request linked to an active pending request; redundant email alert suppressed.',
      });
    }

    if (emailRuntimeConfig.emailNotificationMode === 'daily_summary') {
      return res.json({
        delivered: false,
        emailStatus: 'pending',
        message: 'Queued for daily administrator summary per notification settings.',
      });
    }

    const targetEmail = emailRuntimeConfig.adminNotificationEmail || process.env.ADMIN_NOTIFICATION_EMAIL || '';
    const resendKey = process.env.RESEND_API_KEY || '';
    const resendFrom = process.env.RESEND_FROM_EMAIL || '';

    if (!resendKey || !resendFrom || !targetEmail) {
      return res.json({
        delivered: false,
        emailStatus: 'failed',
        error:
          !targetEmail
            ? 'Administrator notification email is not configured in Admin Settings.'
            : 'Transactional email credentials (RESEND_API_KEY / RESEND_FROM_EMAIL) are not configured on the server.',
      });
    }

    try {
      const resend = new Resend(resendKey);
      const submittedAt = new Date().toISOString();
      const { error } = await resend.emails.send({
        from: `GCUF Knowledge Tree <${resendFrom}>`,
        to: [targetEmail],
        subject: 'New Missing Resource Request - GCUF Knowledge Tree',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden;">
            <div style="background: #06285D; color: #ffffff; padding: 18px 24px;">
              <h2 style="margin: 0; font-size: 18px;">New Missing Resource Request</h2>
              <p style="margin: 4px 0 0; color: #FFC928; font-size: 13px;">GCUF Knowledge Tree</p>
            </div>
            <div style="padding: 20px 24px; color: #0f172a; font-size: 14px; line-height: 1.6;">
              <p><strong>Request ID:</strong> ${escapeHtml(data.requestCode)}</p>
              <p><strong>Requested Resource:</strong> ${escapeHtml(data.requestedResource)}</p>
              <p><strong>Department:</strong> ${escapeHtml(data.department)}</p>
              <p><strong>Degree Program:</strong> ${escapeHtml(data.degreeProgram)}</p>
              <p><strong>Semester:</strong> ${escapeHtml(data.semester)}</p>
              <p><strong>Resource Type:</strong> ${escapeHtml(data.resourceType)}</p>
              <p><strong>Student Email:</strong> ${data.studentEmail ? escapeHtml(data.studentEmail) : 'Not provided'}</p>
              <p><strong>Submission Date & Time:</strong> ${escapeHtml(submittedAt)}</p>
            </div>
          </div>
        `,
      });

      if (error) {
        return res.json({
          delivered: false,
          emailStatus: 'failed',
          error: error.message,
        });
      }

      return res.json({
        delivered: true,
        emailStatus: 'sent',
      });
    } catch (err) {
      return res.json({
        delivered: false,
        emailStatus: 'failed',
        error: err instanceof Error ? err.message : 'Email service delivery error',
      });
    }
  });

  // Vite middleware in dev; static dist in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GCUF Knowledge Tree server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

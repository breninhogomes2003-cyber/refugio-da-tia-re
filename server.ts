import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const SCRYPT_KEYLEN = 64;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 25;

type UserRole = 'user' | 'admin';
type DonationStatus = 'pix_gerado' | 'informou_pagamento';

interface StoredUser {
  id: string;
  username: string;
  usernameNormalized: string;
  name: string;
  email: string;
  cpfMasked: string;
  role: 'user';
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredAdminClaim {
  username: string;
  usernameNormalized: string;
  passwordSalt: string;
  passwordHash: string;
  claimedAt: string;
}

interface StoredDonation {
  id: string;
  txId: string;
  userId: string;
  username: string;
  donorName: string;
  donorEmail: string;
  donorCpfMasked: string;
  amount: number;
  status: DonationStatus;
  createdAt: string;
  confirmedAt: string | null;
  confirmTokenHash?: string;
}

function toPublicDonation(record: StoredDonation) {
  return {
    id: record.id,
    txId: record.txId,
    userId: record.userId,
    username: record.username,
    donorName: record.donorName,
    donorEmail: record.donorEmail,
    donorCpfMasked: record.donorCpfMasked,
    amount: record.amount,
    status: record.status,
    createdAt: record.createdAt,
    confirmedAt: record.confirmedAt,
  };
}

interface StoreData {
  adminClaim: StoredAdminClaim | null;
  users: StoredUser[];
  donations: StoredDonation[];
}

interface SessionRecord {
  userId: string;
  username: string;
  name: string;
  email: string;
  cpfMasked: string;
  role: UserRole;
  expiresAt: number;
}

interface AuthenticatedRequest extends Request {
  session?: SessionRecord;
  sessionTokenHash?: string;
}

const sessions = new Map<string, SessionRecord>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStore(): StoreData {
  try {
    ensureDataDir();
    if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
      return { adminClaim: null, users: [], donations: [] };
    }
    if (!fs.existsSync(STORE_PATH)) {
      return { adminClaim: null, users: [], donations: [] };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      adminClaim: parsed.adminClaim ?? null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      donations: Array.isArray(parsed.donations) ? parsed.donations : [],
    };
  } catch {
    return { adminClaim: null, users: [], donations: [] };
  }
}

const store: StoreData = loadStore();

function persistStore(): void {
  ensureDataDir();
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) return;
  const tmpPath = path.resolve(DATA_DIR, 'store.json.tmp');
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), { encoding: 'utf-8', mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
}

function normalizeUsername(raw: string): string {
  return raw.normalize('NFC').trim().toLocaleLowerCase('pt-BR');
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password.normalize('NFC'), usedSalt, SCRYPT_KEYLEN);
  return { salt: usedSalt, hash: derived.toString('hex') };
}

function verifyPassword(password: string, salt: string, expectedHexHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password.normalize('NFC'), salt, SCRYPT_KEYLEN);
    const expected = Buffer.from(expectedHexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a.normalize('NFC'), 'utf-8');
  const bufB = Buffer.from(b.normalize('NFC'), 'utf-8');
  const hashA = crypto.createHash('sha256').update(bufA).digest();
  const hashB = crypto.createHash('sha256').update(bufB).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSession(record: Omit<SessionRecord, 'expiresAt'>): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  sessions.set(tokenHash, {
    ...record,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return rawToken;
}

function getEnvAdmin(): { username: string; usernameNormalized: string; password: string } | null {
  const envUser = (process.env.ADMIN_USERNAME ?? '').trim();
  const envPass = process.env.ADMIN_PASSWORD ?? '';
  if (!envUser || !envPass) return null;
  return {
    username: envUser.normalize('NFC'),
    usernameNormalized: normalizeUsername(envUser),
    password: envPass.normalize('NFC'),
  };
}

function isAdminConfigured(): boolean {
  return getEnvAdmin() !== null || store.adminClaim !== null;
}

function maskCpf(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 11) return '***.***.***-**';
  return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
}

function isValidCpf(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(digits[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  if (remainder !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += Number(digits[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  return remainder === Number(digits[10]);
}

function isValidEmail(email: string): boolean {
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidUsername(raw: string): boolean {
  const trimmed = raw.normalize('NFC').trim();
  return (
    trimmed.length >= 3 &&
    trimmed.length <= 40 &&
    /^[\p{L}\p{N}._-]+$/u.test(trimmed)
  );
}

function isValidTxId(raw: string): boolean {
  return /^[A-Z0-9]{4,25}$/.test(raw);
}

function toPublicUser(session: SessionRecord) {
  return {
    id: session.userId,
    username: session.username,
    name: session.name,
    email: session.email,
    cpfMasked: session.cpfMasked,
    role: session.role,
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Faça login para continuar.' });
    return;
  }
  const tokenHash = hashToken(token);
  const session = sessions.get(tokenHash);
  if (!session || session.expiresAt < Date.now()) {
    if (session) sessions.delete(tokenHash);
    res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
    return;
  }
  req.session = session;
  req.sessionTokenHash = tokenHash;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.session?.role !== 'admin') {
      res.status(403).json({ error: 'Acesso restrito ao administrador.' });
      return;
    }
    next();
  });
}

// Cleanup expired sessions periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, session] of sessions.entries()) {
    if (session.expiresAt < now) sessions.delete(key);
  }
  for (const [key, entry] of loginAttempts.entries()) {
    if (entry.resetAt < now) loginAttempts.delete(key);
  }
}, 15 * 60 * 1000).unref();

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/auth/status', (_req, res) => {
    const envAdmin = getEnvAdmin();
    res.json({
      adminConfigured: isAdminConfigured(),
      adminManagedByEnv: envAdmin !== null,
      canClaimAdmin: !isAdminConfigured(),
    });
  });

  app.post('/api/auth/admin-setup', (req, res) => {
    if (isAdminConfigured()) {
      res.status(409).json({
        error: 'A conta de administrador já foi configurada.',
      });
      return;
    }

    const clientIp = req.ip ?? 'unknown';
    if (!checkRateLimit(`setup:${clientIp}`)) {
      res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
      return;
    }

    const rawUsername = typeof req.body?.username === 'string' ? req.body.username : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';
    const username = rawUsername.normalize('NFC').trim();
    const password = rawPassword.normalize('NFC');

    if (!isValidUsername(username)) {
      res.status(400).json({
        error: 'Usuário deve ter entre 3 e 40 caracteres (letras, números, ponto, traço ou sublinhado).',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'A senha do administrador deve ter pelo menos 6 caracteres.',
      });
      return;
    }

    const usernameNormalized = normalizeUsername(username);
    if (store.users.some((u) => u.usernameNormalized === usernameNormalized)) {
      res.status(409).json({
        error: 'Este nome de usuário já está em uso por um doador.',
      });
      return;
    }

    const { salt, hash } = hashPassword(password);
    store.adminClaim = {
      username,
      usernameNormalized,
      passwordSalt: salt,
      passwordHash: hash,
      claimedAt: new Date().toISOString(),
    };
    persistStore();

    const sessionData: Omit<SessionRecord, 'expiresAt'> = {
      userId: 'admin',
      username: store.adminClaim.username,
      name: 'Administrador',
      email: 'contato@tiarebrasil.com.br',
      cpfMasked: '',
      role: 'admin',
    };
    const token = createSession(sessionData);

    res.status(201).json({
      token,
      user: toPublicUser({ ...sessionData, expiresAt: Date.now() + SESSION_TTL_MS }),
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const clientIp = req.ip ?? 'unknown';
    if (!checkRateLimit(`reg:${clientIp}`)) {
      res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
      return;
    }

    const rawUsername = typeof req.body?.username === 'string' ? req.body.username : '';
    const rawName = typeof req.body?.name === 'string' ? req.body.name : '';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const rawCpf = typeof req.body?.cpf === 'string' ? req.body.cpf : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    const username = rawUsername.normalize('NFC').trim();
    const usernameNormalized = normalizeUsername(username);
    const name = rawName.trim().slice(0, 120);
    const email = rawEmail.trim().toLowerCase();
    const password = rawPassword.normalize('NFC');

    if (!isValidUsername(username)) {
      res.status(400).json({
        error: 'Usuário deve ter entre 3 e 40 caracteres (letras, números, ponto, traço ou sublinhado).',
      });
      return;
    }
    if (name.length < 3) {
      res.status(400).json({ error: 'Informe seu nome completo.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Informe um e-mail válido.' });
      return;
    }
    if (!isValidCpf(rawCpf)) {
      res.status(400).json({ error: 'Informe um CPF válido (11 dígitos).' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
      return;
    }

    const envAdmin = getEnvAdmin();
    if (
      (envAdmin && envAdmin.usernameNormalized === usernameNormalized) ||
      (store.adminClaim && store.adminClaim.usernameNormalized === usernameNormalized)
    ) {
      res.status(409).json({ error: 'Este nome de usuário não está disponível.' });
      return;
    }

    if (store.users.some((u) => u.usernameNormalized === usernameNormalized)) {
      res.status(409).json({ error: 'Já existe uma conta com este usuário.' });
      return;
    }
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Já existe uma conta com este e-mail.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      username,
      usernameNormalized,
      name,
      email,
      cpfMasked: maskCpf(rawCpf),
      role: 'user',
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    persistStore();

    const sessionData: Omit<SessionRecord, 'expiresAt'> = {
      userId: newUser.id,
      username: newUser.username,
      name: newUser.name,
      email: newUser.email,
      cpfMasked: newUser.cpfMasked,
      role: 'user',
    };
    const token = createSession(sessionData);

    res.status(201).json({
      token,
      user: toPublicUser({ ...sessionData, expiresAt: Date.now() + SESSION_TTL_MS }),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const clientIp = req.ip ?? 'unknown';
    if (!checkRateLimit(`login:${clientIp}`)) {
      res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
      return;
    }

    const rawUsername = typeof req.body?.username === 'string' ? req.body.username : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';
    const identifier = normalizeUsername(rawUsername);
    const password = rawPassword.normalize('NFC');

    if (!identifier || !password) {
      res.status(400).json({ error: 'Informe usuário (ou e-mail) e senha.' });
      return;
    }

    // 1. Env admin ALWAYS overrides claimed fallback admin hash
    const envAdmin = getEnvAdmin();
    if (envAdmin && identifier === envAdmin.usernameNormalized) {
      if (timingSafeTextEqual(password, envAdmin.password)) {
        const sessionData: Omit<SessionRecord, 'expiresAt'> = {
          userId: 'admin',
          username: envAdmin.username,
          name: 'Administrador',
          email: 'contato@tiarebrasil.com.br',
          cpfMasked: '',
          role: 'admin',
        };
        const token = createSession(sessionData);
        res.json({
          token,
          user: toPublicUser({ ...sessionData, expiresAt: Date.now() + SESSION_TTL_MS }),
        });
        return;
      }
      res.status(401).json({ error: 'Usuário ou senha inválidos.' });
      return;
    }

    // 2. Claimed first-run admin account (only when env admin is unset)
    if (!envAdmin && store.adminClaim && identifier === store.adminClaim.usernameNormalized) {
      if (
        verifyPassword(password, store.adminClaim.passwordSalt, store.adminClaim.passwordHash)
      ) {
        const sessionData: Omit<SessionRecord, 'expiresAt'> = {
          userId: 'admin',
          username: store.adminClaim.username,
          name: 'Administrador',
          email: 'contato@tiarebrasil.com.br',
          cpfMasked: '',
          role: 'admin',
        };
        const token = createSession(sessionData);
        res.json({
          token,
          user: toPublicUser({ ...sessionData, expiresAt: Date.now() + SESSION_TTL_MS }),
        });
        return;
      }
      res.status(401).json({ error: 'Usuário ou senha inválidos.' });
      return;
    }

    // 3. Normal registered user (by username or email)
    const user = store.users.find(
      (u) => u.usernameNormalized === identifier || u.email === identifier
    );
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Usuário ou senha inválidos.' });
      return;
    }

    const sessionData: Omit<SessionRecord, 'expiresAt'> = {
      userId: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      cpfMasked: user.cpfMasked,
      role: 'user',
    };
    const token = createSession(sessionData);

    res.json({
      token,
      user: toPublicUser({ ...sessionData, expiresAt: Date.now() + SESSION_TTL_MS }),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: toPublicUser(req.session!) });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.sessionTokenHash) {
      sessions.delete(req.sessionTokenHash);
    }
    res.json({ ok: true });
  });

  app.post('/api/donations', (req: AuthenticatedRequest, res) => {
    const token = extractBearerToken(req);
    let session: SessionRecord | null = null;
    if (token) {
      const tokenHash = hashToken(token);
      const found = sessions.get(tokenHash);
      if (!found || found.expiresAt < Date.now()) {
        if (found) sessions.delete(tokenHash);
        res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
        return;
      }
      session = found;
    } else {
      const clientIp = req.ip ?? 'unknown';
      if (!checkRateLimit(`donation:${clientIp}`)) {
        res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
        return;
      }
    }

    const rawAmount = Number(req.body?.amount);
    const rawTxId = typeof req.body?.txId === 'string' ? req.body.txId.trim().toUpperCase() : '';
    const rawDonorName = typeof req.body?.donorName === 'string' ? req.body.donorName.trim() : '';
    const rawDonorEmail = typeof req.body?.donorEmail === 'string' ? req.body.donorEmail.trim().toLowerCase() : '';
    const rawDonorCpf = typeof req.body?.donorCpf === 'string' ? req.body.donorCpf : '';

    if (!Number.isFinite(rawAmount) || rawAmount < 10 || rawAmount > 1_000_000) {
      res.status(400).json({ error: 'Valor de doação inválido (mínimo R$ 10).' });
      return;
    }
    if (!isValidTxId(rawTxId)) {
      res.status(400).json({ error: 'Identificador do Pix inválido.' });
      return;
    }
    if (rawDonorName.length < 3 || rawDonorName.length > 120) {
      res.status(400).json({ error: 'Informe seu nome completo.' });
      return;
    }
    if (!isValidEmail(rawDonorEmail)) {
      res.status(400).json({ error: 'Informe um e-mail válido.' });
      return;
    }
    if (!session && !isValidCpf(rawDonorCpf)) {
      res.status(400).json({ error: 'Informe um CPF válido (11 dígitos).' });
      return;
    }

    const cpfMasked = isValidCpf(rawDonorCpf)
      ? maskCpf(rawDonorCpf)
      : session?.cpfMasked || '***.***.***-**';

    const existing = store.donations.find((d) => d.txId === rawTxId);
    if (existing) {
      if (session && (existing.userId === session.userId || session.role === 'admin')) {
        res.json({ donation: toPublicDonation(existing) });
        return;
      }
      res.status(409).json({ error: 'Identificador do Pix já registrado.' });
      return;
    }

    const confirmToken = session ? null : crypto.randomBytes(24).toString('hex');
    const record: StoredDonation = {
      id: crypto.randomUUID(),
      txId: rawTxId,
      userId: session ? session.userId : 'guest',
      username: session ? session.username : 'sem-cadastro',
      donorName: rawDonorName,
      donorEmail: rawDonorEmail,
      donorCpfMasked: cpfMasked,
      amount: Math.round(rawAmount * 100) / 100,
      status: 'pix_gerado',
      createdAt: new Date().toISOString(),
      confirmedAt: null,
      ...(confirmToken ? { confirmTokenHash: hashToken(confirmToken) } : {}),
    };
    store.donations.unshift(record);
    persistStore();

    res.status(201).json({
      donation: toPublicDonation(record),
      ...(confirmToken ? { confirmToken } : {}),
    });
  });

  app.patch('/api/donations/:txId/confirm', (req: AuthenticatedRequest, res) => {
    const txId = String(req.params.txId ?? '').trim().toUpperCase();
    if (!isValidTxId(txId)) {
      res.status(400).json({ error: 'Identificador do Pix inválido.' });
      return;
    }

    const record = store.donations.find((d) => d.txId === txId);
    if (!record) {
      res.status(404).json({ error: 'Registro do Pix não encontrado.' });
      return;
    }

    const bearerToken = extractBearerToken(req);
    let authorized = false;

    if (bearerToken) {
      const tokenHash = hashToken(bearerToken);
      const session = sessions.get(tokenHash);
      if (!session || session.expiresAt < Date.now()) {
        if (session) sessions.delete(tokenHash);
        res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
        return;
      }
      authorized = record.userId === session.userId || session.role === 'admin';
    } else if (record.userId === 'guest' && record.confirmTokenHash) {
      const rawGuestToken =
        typeof req.headers['x-donation-token'] === 'string'
          ? req.headers['x-donation-token'].trim()
          : '';
      if (rawGuestToken) {
        authorized = timingSafeTextEqual(hashToken(rawGuestToken), record.confirmTokenHash);
      }
    }

    if (!authorized) {
      res.status(403).json({ error: 'Você não tem permissão para atualizar este Pix.' });
      return;
    }

    if (record.status !== 'informou_pagamento') {
      record.status = 'informou_pagamento';
      record.confirmedAt = new Date().toISOString();
      persistStore();
    }

    res.json({ donation: toPublicDonation(record) });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const totalGeneratedCount = store.donations.length;
    const totalConfirmedCount = store.donations.filter(
      (d) => d.status === 'informou_pagamento'
    ).length;
    const totalGeneratedAmount = store.donations.reduce((acc, d) => acc + d.amount, 0);
    const totalConfirmedAmount = store.donations
      .filter((d) => d.status === 'informou_pagamento')
      .reduce((acc, d) => acc + d.amount, 0);

    const safeUsers = store.users
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => ({
        id: u.id,
        username: u.username,
        name: u.name,
        email: u.email,
        cpfMasked: u.cpfMasked,
        createdAt: u.createdAt,
      }));

    res.json({
      summary: {
        totalGeneratedCount,
        totalConfirmedCount,
        totalGeneratedAmount,
        totalConfirmedAmount,
        totalUsers: store.users.length,
      },
      donations: store.donations.map(toPublicDonation),
      users: safeUsers,
      adminManagedByEnv: getEnvAdmin() !== null,
    });
  });

  app.delete('/api/admin/donations/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id ?? '').trim();
    if (!id || id.length > 80 || !/^[a-zA-Z0-9-]+$/.test(id)) {
      res.status(400).json({ error: 'Identificador inválido.' });
      return;
    }

    const index = store.donations.findIndex((d) => d.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Registro Pix não encontrado.' });
      return;
    }

    store.donations.splice(index, 1);
    persistStore();
    res.json({ ok: true, deletedId: id });
  });

  app.delete('/api/admin/donations', requireAdmin, (_req, res) => {
    const deletedCount = store.donations.length;
    store.donations = [];
    persistStore();
    res.json({ ok: true, deletedCount });
  });

  app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id ?? '').trim();
    if (!id || id.length > 80 || !/^[a-zA-Z0-9-]+$/.test(id) || id === 'admin') {
      res.status(400).json({ error: 'Identificador de usuário inválido.' });
      return;
    }

    const index = store.users.findIndex((u) => u.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }

    store.users.splice(index, 1);
    for (const [tokenHash, session] of sessions.entries()) {
      if (session.userId === id && session.role !== 'admin') {
        sessions.delete(tokenHash);
      }
    }
    persistStore();
    res.json({ ok: true, deletedId: id });
  });

  app.delete('/api/admin/users', requireAdmin, (_req, res) => {
    const deletedCount = store.users.length;
    store.users = [];
    for (const [tokenHash, session] of sessions.entries()) {
      if (session.role !== 'admin') {
        sessions.delete(tokenHash);
      }
    }
    persistStore();
    res.json({ ok: true, deletedCount });
  });

  app.delete('/api/admin/records', requireAdmin, (_req, res) => {
    const deletedDonations = store.donations.length;
    const deletedUsers = store.users.length;
    store.donations = [];
    store.users = [];
    for (const [tokenHash, session] of sessions.entries()) {
      if (session.role !== 'admin') {
        sessions.delete(tokenHash);
      }
    }
    persistStore();
    res.json({ ok: true, deletedDonations, deletedUsers });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Rota não encontrada.' });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Erro ao iniciar servidor:', err);
  process.exit(1);
});

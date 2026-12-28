import crypto from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signParentToken(secret: string, familyId = 'default', ttlMs = 1000 * 60 * 60 * 24 * 7): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(JSON.stringify({ exp, fid: familyId }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function parseParentToken(token: string | undefined, secret: string): { familyId: string; exp: number } | null {
  if (!token) return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expected, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  // Legacy numeric exp token format compatibility
  if (/^\d+$/.test(payload)) {
    const exp = Number(payload);
    if (!Number.isFinite(exp) || exp < Date.now()) return null;
    return { familyId: 'default', exp };
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number; fid?: string };
    if (!decoded.exp || !Number.isFinite(decoded.exp) || decoded.exp < Date.now()) return null;
    return { familyId: decoded.fid || 'default', exp: decoded.exp };
  } catch {
    return null;
  }
}

export function verifyParentToken(token: string | undefined, secret: string): boolean {
  return parseParentToken(token, secret) !== null;
}

export function extractTokenFromReq(req: FastifyRequest): string | undefined {
  const auth = req.headers.authorization;
  return auth?.startsWith('Bearer ') ? auth.slice(7).trim() : (req.headers['x-parent-token'] as string | undefined);
}

export function getOptionalFamilyId(req: FastifyRequest, secret: string): string | null {
  const parsed = parseParentToken(extractTokenFromReq(req), secret);
  return parsed?.familyId ?? null;
}

export function requireParent(secret: string) {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const parsed = parseParentToken(extractTokenFromReq(req), secret);
    if (!parsed) {
      return reply.code(401).send({ error: 'Ebeveyn doğrulaması gerekli.' });
    }
    (req as FastifyRequest & { familyId?: string }).familyId = parsed.familyId;
  };
}

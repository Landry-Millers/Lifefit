import jwt, { type Secret } from "jsonwebtoken";

function getJwtSecret(): Secret {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is required. Please set it in your environment.");
  }
  return secret;
}

const JWT_SECRET = getJwtSecret();
const ACCESS_EXPIRES_IN = "15m";
const REFRESH_EXPIRES_IN = "30d";

export type AuthPayload = {
  sub: string;
  email: string;
  name: string;
};

type TokenPayload = AuthPayload & { type: "access" | "refresh" };

export function signAccessToken(payload: AuthPayload): string {
  return jwt.sign({ ...payload, type: "access" satisfies TokenPayload["type"] }, JWT_SECRET, {
    expiresIn: ACCESS_EXPIRES_IN,
  });
}

export function signRefreshToken(payload: AuthPayload): string {
  return jwt.sign({ ...payload, type: "refresh" satisfies TokenPayload["type"] }, JWT_SECRET, {
    expiresIn: REFRESH_EXPIRES_IN,
  });
}

function verifyToken(token: string, type: TokenPayload["type"]): AuthPayload {
  const payload = jwt.verify(token, JWT_SECRET) as unknown as TokenPayload;
  if (payload.type !== type) {
    throw new Error("Invalid token type");
  }
  return { sub: payload.sub, email: payload.email, name: payload.name };
}

export function verifyAccessToken(token: string): AuthPayload {
  return verifyToken(token, "access");
}

export function verifyRefreshToken(token: string): AuthPayload {
  return verifyToken(token, "refresh");
}
